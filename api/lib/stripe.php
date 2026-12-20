<?php
// Cliente mínimo para la API REST de Stripe, sin dependencias de
// Composer (útil en hosting compartido donde instalar el SDK oficial
// puede no ser posible). Sigue el mismo patrón que el ejemplo oficial
// de Stripe para PHP: https://github.com/stripe-samples/checkout-one-time-payments
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function stripe_configurado(): bool
{
    return STRIPE_SECRET_KEY !== '' && STRIPE_WEBHOOK_SECRET !== '';
}

// Llamada genérica a la API REST de Stripe (form-urlencoded, igual que
// exige su API — PHP codifica arrays anidados en notación con corchetes
// automáticamente con http_build_query, que es lo que Stripe espera).
function stripe_request(string $metodo, string $ruta, array $parametros = []): array
{
    $ch = curl_init('https://api.stripe.com/v1/' . ltrim($ruta, '/'));
    $opciones = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $metodo,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . STRIPE_SECRET_KEY,
            'Content-Type: application/x-www-form-urlencoded',
        ],
        CURLOPT_TIMEOUT => 20,
    ];
    if ($metodo === 'POST' && $parametros) {
        $opciones[CURLOPT_POSTFIELDS] = http_build_query($parametros);
    }
    curl_setopt_array($ch, $opciones);
    $respuesta = curl_exec($ch);
    $codigo = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $errorCurl = curl_error($ch);
    curl_close($ch);

    if ($respuesta === false) {
        json_error('No se pudo contactar a Stripe: ' . $errorCurl, 502);
    }

    $datos = json_decode($respuesta, true);
    if ($codigo >= 400) {
        $mensaje = $datos['error']['message'] ?? 'Error desconocido de Stripe.';
        json_error('Stripe rechazó la operación: ' . $mensaje, 502);
    }
    return is_array($datos) ? $datos : [];
}

// Crea una Checkout Session con los ítems ya calculados en el servidor.
// $lineas: [{ name, unitAmountCents, qty }, ...]
function stripe_crear_checkout_session(array $lineas, int $pedidoId, string $successUrl, string $cancelUrl): array
{
    $params = [
        'mode' => 'payment',
        'success_url' => $successUrl,
        'cancel_url' => $cancelUrl,
        'client_reference_id' => (string) $pedidoId,
        'metadata' => ['pedido_id' => (string) $pedidoId],
    ];
    foreach (array_values($lineas) as $i => $l) {
        $params['line_items'][$i]['quantity'] = $l['qty'];
        $params['line_items'][$i]['price_data']['currency'] = 'usd';
        $params['line_items'][$i]['price_data']['unit_amount'] = $l['unitAmountCents'];
        $params['line_items'][$i]['price_data']['product_data']['name'] = mb_substr($l['name'], 0, 250);
    }
    return stripe_request('POST', 'checkout/sessions', $params);
}

// Verifica la firma del webhook (implementación manual del algoritmo
// documentado por Stripe: HMAC-SHA256 sobre "timestamp.payload").
function stripe_verificar_firma(string $payload, string $header, string $secreto): array
{
    $partes = [];
    foreach (explode(',', $header) as $par) {
        [$k, $v] = array_pad(explode('=', $par, 2), 2, null);
        $partes[$k][] = $v;
    }
    $timestamp = $partes['t'][0] ?? null;
    $firmas = $partes['v1'] ?? [];
    if (!$timestamp || !$firmas) {
        json_error('Firma de webhook inválida.', 403);
    }

    // Rechaza eventos con más de 5 minutos (evita ataques de repetición)
    if (abs(time() - (int) $timestamp) > 300) {
        json_error('Webhook expirado.', 403);
    }

    $esperada = hash_hmac('sha256', $timestamp . '.' . $payload, $secreto);
    $valida = false;
    foreach ($firmas as $f) {
        if (hash_equals($esperada, (string) $f)) {
            $valida = true;
            break;
        }
    }
    if (!$valida) {
        json_error('Firma de webhook inválida.', 403);
    }

    $evento = json_decode($payload, true);
    if (!is_array($evento)) {
        json_error('Payload de webhook inválido.', 400);
    }
    return $evento;
}
