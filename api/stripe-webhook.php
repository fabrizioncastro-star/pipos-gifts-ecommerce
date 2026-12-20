<?php
// Webhook de Stripe — el ÚNICO lugar donde un pedido pasa a "pagado".
// Configúralo en Stripe Dashboard → Developers → Webhooks:
//   URL:    https://TU-DOMINIO/api/stripe-webhook.php
//   Evento: checkout.session.completed
// Stripe firma cada petición; verificamos esa firma antes de confiar
// en nada del contenido (evita que cualquiera falsifique un "pagado").
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/stripe.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Método no permitido.', 405);
}
if (!stripe_configurado()) {
    json_error('Webhook no configurado.', 503);
}

$payload = file_get_contents('php://input');
$firma = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
if ($firma === '') {
    json_error('Falta la firma del webhook.', 403);
}

$evento = stripe_verificar_firma($payload, $firma, STRIPE_WEBHOOK_SECRET);

if (($evento['type'] ?? '') === 'checkout.session.completed') {
    $session = $evento['data']['object'] ?? [];
    $sessionId = $session['id'] ?? null;
    $paymentIntentId = $session['payment_intent'] ?? null;
    $correoCliente = $session['customer_details']['email'] ?? null;
    $pedidoId = (int) ($session['metadata']['pedido_id'] ?? $session['client_reference_id'] ?? 0);

    if ($sessionId && $pedidoId > 0) {
        // Idempotente: si Stripe reenvía el mismo evento, la segunda vez
        // no encuentra filas en estado 'pendiente' y no hace nada.
        $st = db()->prepare(
            "UPDATE pedidos
             SET estado_pago = 'pagado', stripe_payment_intent_id = ?
             WHERE id = ? AND stripe_checkout_session_id = ? AND estado_pago = 'pendiente'"
        );
        $st->execute([$paymentIntentId, $pedidoId, $sessionId]);

        // Asignar el correo del cliente al cargo dispara el envío del
        // recibo de Stripe (requiere tener activados los "correos de
        // pagos exitosos" en el Dashboard de Stripe). La descripción
        // aparece en el recibo: así el cliente ve su número de pedido.
        if ($st->rowCount() > 0 && $paymentIntentId && $correoCliente) {
            $pi = stripe_request('GET', 'payment_intents/' . $paymentIntentId);
            $chargeId = $pi['latest_charge'] ?? null;
            if ($chargeId) {
                stripe_request('POST', 'charges/' . $chargeId, [
                    'receipt_email' => $correoCliente,
                    'description' => "Pedido #$pedidoId — Pipo's Flowers & Gifts",
                ]);
            }
        }
    }
}

// Stripe solo necesita un 200 para dejar de reintentar
json_out(['received' => true]);
