<?php
// Consulta pública de UN pedido, para la página de confirmación y el
// seguimiento de pedido del cliente (sin cuenta).
//
// GET ?id=N&session=cs_...  → confirmación post-pago. El session id de
//     Stripe funciona como token secreto: solo el navegador que pagó lo
//     tiene. Devuelve el pedido aunque siga 'pendiente' (el webhook
//     puede tardar unos segundos en confirmarlo).
// GET ?id=N&email=...       → seguimiento. Exige que el correo coincida
//     con el del pedido y solo muestra pedidos ya pagados (no revela
//     carritos abandonados).
//
// SEGURIDAD: rate limit agresivo (los ids son secuenciales; sin el
// correo o el session id correctos no se revela nada), comparación de
// session id en tiempo constante, y respuesta sin datos de contacto
// (no incluye teléfono ni correo del cliente).
require_once __DIR__ . '/lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_error('Método no permitido.', 405);
}

rate_limit('pedido_publico', 20, 600);

$id = (int) ($_GET['id'] ?? 0);
$session = is_string($_GET['session'] ?? null) ? trim($_GET['session']) : '';
$email = is_string($_GET['email'] ?? null) ? trim($_GET['email']) : '';

if ($id <= 0 || ($session === '' && $email === '')) {
    json_error('Faltan datos para buscar el pedido.');
}

$st = db()->prepare('SELECT * FROM pedidos WHERE id = ?');
$st->execute([$id]);
$p = $st->fetch();

$noEncontrado = 'No encontramos un pedido con esos datos. Revisa el número y el correo.';
if (!$p) {
    json_error($noEncontrado, 404);
}

if ($session !== '') {
    $guardado = (string) ($p['stripe_checkout_session_id'] ?? '');
    if ($guardado === '' || !hash_equals($guardado, $session)) {
        json_error($noEncontrado, 404);
    }
} else {
    if (strcasecmp((string) $p['cliente_email'], $email) !== 0) {
        json_error($noEncontrado, 404);
    }
    // Visible: pagados y pagos manuales en verificación. Oculto: carritos
    // abandonados de Stripe ('pendiente') y pagos rechazados.
    if (!in_array($p['estado_pago'], ['pagado', 'por_verificar'], true)) {
        json_error($noEncontrado, 404);
    }
}

$stItems = db()->prepare('SELECT * FROM pedido_items WHERE pedido_id = ? ORDER BY id');
$stItems->execute([$id]);
$items = $stItems->fetchAll();

$stExtras = db()->prepare(
    'SELECT pie.* FROM pedido_item_extras pie
     INNER JOIN pedido_items pi ON pi.id = pie.pedido_item_id
     WHERE pi.pedido_id = ? ORDER BY pie.id'
);
$stExtras->execute([$id]);
$extrasPorItem = [];
foreach ($stExtras->fetchAll() as $ex) {
    $extrasPorItem[(int) $ex['pedido_item_id']][] = [
        'name' => $ex['nombre_extra'],
        'price' => (float) $ex['precio_unitario'],
        'qty' => (int) $ex['cantidad'],
    ];
}

$itemsOut = [];
foreach ($items as $it) {
    $opciones = [];
    if (!empty($it['opciones_texto'])) {
        $dec = json_decode($it['opciones_texto'], true);
        if (is_array($dec)) $opciones = $dec;
    }
    $itemsOut[] = [
        'name' => $it['nombre_producto'],
        'qty' => (int) $it['cantidad'],
        'price' => (float) $it['precio_unitario'],
        'extras' => $extrasPorItem[(int) $it['id']] ?? [],
        'options' => $opciones,
        'dedication' => $it['dedicatoria'] ?? null,
    ];
}

json_out([
    'id' => (int) $p['id'],
    'firstName' => $p['cliente_nombre'],
    'lastName' => $p['cliente_apellido'],
    'date' => substr($p['creado_en'], 0, 10),
    'paymentStatus' => $p['estado_pago'],           // pendiente | pagado
    'orderStatus' => $p['estado_pedido'],           // pendiente | en_preparacion | enviado | entregado | cancelado
    'deliveryType' => $p['tipo_entrega'],           // delivery | recojo_tienda
    'address' => $p['tipo_entrega'] === 'delivery' ? $p['direccion_envio'] : null,
    'subtotal' => (float) $p['subtotal'],
    'shipping' => (float) $p['costo_envio'],
    'tax' => (float) $p['impuesto'],
    'fee' => (float) ($p['comision'] ?? 0),
    'manualMethod' => $p['metodo_manual'] ?? null,
    'total' => (float) $p['total'],
    'items' => $itemsOut,
]);
