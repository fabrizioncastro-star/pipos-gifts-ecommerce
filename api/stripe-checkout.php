<?php
// Crea la Checkout Session de Stripe para un pedido ya registrado
// (creado antes por pedidos.php, en estado_pago = 'pendiente') y
// devuelve la URL de pago hospedada por Stripe. El navegador redirige
// ahí — nunca vemos ni tocamos el número de tarjeta.
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/stripe.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Método no permitido.', 405);
}

if (!stripe_configurado()) {
    json_error('Los pagos en línea todavía no están activados. Intenta más tarde.', 503);
}

rate_limit('stripe_checkout', 15, 600);

$b = body_json();
$pedidoId = (int) ($b['orderId'] ?? 0);
if ($pedidoId <= 0) {
    json_error('Falta el identificador del pedido.');
}

$pdo = db();
$st = $pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
$st->execute([$pedidoId]);
$pedido = $st->fetch();

if (!$pedido) {
    json_error('Pedido no encontrado.', 404);
}
if ($pedido['estado_pago'] !== 'pendiente') {
    json_error('Este pedido ya fue procesado.', 409);
}

$stItems = $pdo->prepare('SELECT * FROM pedido_items WHERE pedido_id = ?');
$stItems->execute([$pedidoId]);
$items = $stItems->fetchAll();

$stExtras = $pdo->prepare(
    'SELECT pie.* FROM pedido_item_extras pie
     INNER JOIN pedido_items pi ON pi.id = pie.pedido_item_id
     WHERE pi.pedido_id = ?'
);
$stExtras->execute([$pedidoId]);
$extrasPorItem = [];
foreach ($stExtras->fetchAll() as $ex) {
    $extrasPorItem[(int) $ex['pedido_item_id']][] = $ex;
}

$lineas = [];
foreach ($items as $it) {
    $lineas[] = [
        'name' => $it['nombre_producto'],
        'unitAmountCents' => (int) round(((float) $it['precio_unitario']) * 100),
        'qty' => (int) $it['cantidad'],
    ];
    foreach ($extrasPorItem[(int) $it['id']] ?? [] as $ex) {
        $lineas[] = [
            'name' => $it['nombre_producto'] . ' — ' . $ex['nombre_extra'],
            'unitAmountCents' => (int) round(((float) $ex['precio_unitario']) * 100),
            'qty' => (int) $ex['cantidad'],
        ];
    }
}
if ((float) $pedido['costo_envio'] > 0) {
    $lineas[] = [
        'name' => 'Envío',
        'unitAmountCents' => (int) round(((float) $pedido['costo_envio']) * 100),
        'qty' => 1,
    ];
}
if ((float) $pedido['impuesto'] > 0) {
    $lineas[] = [
        'name' => 'Sales tax',
        'unitAmountCents' => (int) round(((float) $pedido['impuesto']) * 100),
        'qty' => 1,
    ];
}

if (count($lineas) === 0) {
    json_error('El pedido no tiene artículos.', 500);
}

$successUrl = SITE_URL . '/checkout?pago=exitoso&pedido=' . $pedidoId . '&session_id={CHECKOUT_SESSION_ID}';
$cancelUrl = SITE_URL . '/checkout?pago=cancelado&pedido=' . $pedidoId;

$session = stripe_crear_checkout_session($lineas, $pedidoId, $successUrl, $cancelUrl);

if (empty($session['id']) || empty($session['url'])) {
    json_error('No se pudo crear la sesión de pago.', 502);
}

$pdo->prepare('UPDATE pedidos SET stripe_checkout_session_id = ? WHERE id = ?')
    ->execute([$session['id'], $pedidoId]);

json_out(['url' => $session['url']]);
