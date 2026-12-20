<?php
// Pedidos (CUS-09 a CUS-11).
// POST                     → crear pedido (público, desde el checkout)
// GET                      → lista de pedidos (admin)
// PUT ?id=N&action=enviar  → marcar como enviado (admin)
//
// SEGURIDAD: todos los precios (producto, descuento, extras y envío) se
// RECALCULAN aquí desde la base de datos. Nunca se confía en los montos
// que manda el navegador.
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/correo.php';

$metodo = $_SERVER['REQUEST_METHOD'];

$ESTADO_PEDIDO = [
    'pendiente' => 'Pendiente',
    'en_preparacion' => 'En preparación',
    'enviado' => 'Enviado',
    'entregado' => 'Entregado',
    'cancelado' => 'Cancelado',
];
$TIPO_ENTREGA = ['delivery' => 'Delivery', 'recojo_tienda' => 'Recojo en tienda'];

// ---------- GET: lista para el panel admin ----------
// Aparecen los pedidos pagados y los de pago manual "por verificar"
// (esperando que el admin confirme el pago). Un pedido 'pendiente' de
// Stripe existe en la BD mientras el cliente está en la página de pago,
// pero no aparece en el panel hasta que el webhook confirme el cobro.
if ($metodo === 'GET') {
    require_admin();
    $pdo = db();
    $pedidos = $pdo->query("SELECT * FROM pedidos WHERE estado_pago IN ('pagado', 'por_verificar') ORDER BY id DESC")->fetchAll();
    $items = $pdo->query('SELECT * FROM pedido_items ORDER BY id')->fetchAll();
    $extras = $pdo->query('SELECT * FROM pedido_item_extras ORDER BY id')->fetchAll();

    $out = [];
    foreach ($pedidos as $p) {
        $itemsPedido = [];
        foreach ($items as $it) {
            if ((int) $it['pedido_id'] !== (int) $p['id']) continue;
            $extrasItem = [];
            foreach ($extras as $ex) {
                if ((int) $ex['pedido_item_id'] !== (int) $it['id']) continue;
                $extrasItem[] = [
                    'id' => (int) $ex['id'],
                    'name' => $ex['nombre_extra'],
                    'price' => (float) $ex['precio_unitario'],
                    'qty' => (int) $ex['cantidad'],
                ];
            }
            $opcionesItem = [];
            if (!empty($it['opciones_texto'])) {
                $dec = json_decode($it['opciones_texto'], true);
                if (is_array($dec)) $opcionesItem = $dec;
            }
            $itemsPedido[] = [
                'name' => $it['nombre_producto'],
                'qty' => (int) $it['cantidad'],
                'price' => (float) $it['precio_unitario'],
                'extras' => $extrasItem,
                'options' => $opcionesItem,
                'dedication' => $it['dedicatoria'] ?? null,
            ];
        }
        $out[] = [
            'id' => (int) $p['id'],
            'clienteNombre' => $p['cliente_nombre'],
            'clienteApellido' => $p['cliente_apellido'],
            'clienteEmail' => $p['cliente_email'],
            'clienteTelefono' => $p['cliente_telefono'],
            'fecha' => substr($p['creado_en'], 0, 10),
            'estadoPedido' => $ESTADO_PEDIDO[$p['estado_pedido']] ?? $p['estado_pedido'],
            'tipoEntrega' => $TIPO_ENTREGA[$p['tipo_entrega']] ?? $p['tipo_entrega'],
            'direccion' => $p['direccion_envio'],
            'subtotal' => (float) $p['subtotal'],
            'costoEnvio' => (float) $p['costo_envio'],
            'impuesto' => (float) $p['impuesto'],
            'comision' => (float) ($p['comision'] ?? 0),
            'total' => (float) $p['total'],
            'estadoPago' => $p['estado_pago'],
            'metodoPago' => $p['metodo_pago'],
            'metodoManual' => $p['metodo_manual'] ?? null,
        ];
        $out[count($out) - 1]['items'] = $itemsPedido;
    }
    json_out($out);
}

// ---------- POST: crear pedido desde el checkout ----------
if ($metodo === 'POST') {
    // Anti-abuso: máx. 10 pedidos por IP cada 10 minutos
    rate_limit('pedido', 10, 600);

    $b = body_json();
    $c = is_array($b['customer'] ?? null) ? $b['customer'] : [];
    $d = is_array($b['delivery'] ?? null) ? $b['delivery'] : [];
    $itemsIn = is_array($b['items'] ?? null) ? $b['items'] : [];

    $nombre = texto_requerido($c['firstName'] ?? null, 100, 'nombre');
    $apellido = texto_requerido($c['lastName'] ?? null, 100, 'apellido');
    $telefono = texto_requerido($c['phone'] ?? null, 30, 'teléfono');
    $email = texto_requerido($c['email'] ?? null, 150, 'correo');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_error('El correo electrónico no es válido.');
    }

    // Método de pago: 'manual' (Zelle/PayPal/transferencia, nace
    // 'por_verificar') o tarjeta vía Stripe (nace 'pendiente' hasta que
    // el webhook confirme). El cliente YA NO elige un método específico
    // al confirmar el pedido — en la pantalla siguiente ve los datos de
    // TODOS los métodos activos y paga con el que prefiera. Por eso el
    // pedido nace sin comisión (nunca sabemos de antemano cuál usará);
    // el admin ve el monto exacto recibido al verificar el comprobante.
    $esManual = ($b['paymentMethod'] ?? '') === 'manual';
    $metodoManual = null;
    $metodoManualDetalles = null;
    $comisionPct = 0.0;
    if ($esManual) {
        $cfgPagos = db()->query('SELECT manual_activo, metodos_json FROM configuracion_pagos WHERE id = 1')->fetch();
        if (!$cfgPagos || !(int) $cfgPagos['manual_activo']) {
            json_error('El pago por transferencia no está disponible en este momento.');
        }
    }

    $tipo = ($d['type'] ?? '') === 'pickup' ? 'recojo_tienda' : 'delivery';
    $direccion = null;
    $millas = null;
    $costoEnvio = 0.0;

    $cfg = db()->query('SELECT tarifa_base, costo_por_milla, impuesto_pct FROM configuracion_envio WHERE id = 1')->fetch();
    if (!$cfg) json_error('Configuración de envío no encontrada.', 500);

    if ($tipo === 'delivery') {
        $direccion = texto_requerido($d['address'] ?? null, 255, 'dirección');
        $millas = numero_requerido($d['miles'] ?? null, 0, 200, 'distancia');
        // Fórmula acordada: max(tarifa base, millas × costo por milla)
        $costoEnvio = round(max((float) $cfg['tarifa_base'], $millas * (float) $cfg['costo_por_milla']), 2);
    }

    if (count($itemsIn) === 0 || count($itemsIn) > 50) {
        json_error('El carrito está vacío.');
    }

    $pdo = db();
    $subtotal = 0.0;
    $lineas = [];

    foreach ($itemsIn as $it) {
        $productoId = (int) ($it['productId'] ?? 0);
        $qty = (int) ($it['qty'] ?? 0);
        if ($productoId <= 0 || $qty <= 0 || $qty > 99) json_error('Artículo inválido en el carrito.');

        $st = $pdo->prepare('SELECT id, nombre, precio, descuento_pct, tiene_extras, opciones_json, dedicatoria_max FROM productos WHERE id = ? AND activo = 1');
        $st->execute([$productoId]);
        $prod = $st->fetch();
        if (!$prod) json_error('Uno de los productos ya no está disponible.');

        // --- Opciones sin costo: validar contra la configuración del producto ---
        $opcionesTexto = null;
        $opcionesIn = is_array($it['options'] ?? null) ? $it['options'] : [];
        if (count($opcionesIn) > 0) {
            $gruposProd = json_decode($prod['opciones_json'] ?? '', true);
            if (!is_array($gruposProd)) json_error('El producto no admite opciones.');
            if (count($opcionesIn) > 10) json_error('Demasiadas opciones.');
            $lineasOpc = [];
            foreach ($opcionesIn as $op) {
                $nombreOp = is_string($op['name'] ?? null) ? trim($op['name']) : '';
                $valorOp = is_string($op['choice'] ?? null) ? trim($op['choice']) : '';
                $valido = false;
                foreach ($gruposProd as $g) {
                    if (($g['name'] ?? '') === $nombreOp && in_array($valorOp, $g['choices'] ?? [], true)) {
                        $valido = true;
                        break;
                    }
                }
                if (!$valido) json_error('Una de las opciones elegidas no es válida.');
                $lineasOpc[] = "$nombreOp: $valorOp";
            }
            $opcionesTexto = json_encode($lineasOpc, JSON_UNESCAPED_UNICODE);
        }

        // --- Dedicatoria: solo si el producto la permite y dentro del límite ---
        $dedicatoria = null;
        $dedIn = is_string($it['dedication'] ?? null) ? trim($it['dedication']) : '';
        if ($dedIn !== '') {
            $maxPalabras = $prod['dedicatoria_max'] !== null ? (int) $prod['dedicatoria_max'] : 0;
            if ($maxPalabras <= 0) json_error('El producto no admite dedicatoria.');
            if (mb_strlen($dedIn) > 2000) json_error('La dedicatoria es demasiado larga.');
            $palabras = preg_split('/\s+/u', $dedIn, -1, PREG_SPLIT_NO_EMPTY);
            if (count($palabras) > $maxPalabras) {
                json_error("La dedicatoria supera el límite de $maxPalabras palabras.");
            }
            $dedicatoria = $dedIn;
        }

        // Precio efectivo calculado EN EL SERVIDOR
        $precio = (float) $prod['precio'];
        if ($prod['descuento_pct'] !== null) {
            $precio = round($precio * (1 - ((int) $prod['descuento_pct']) / 100), 2);
        }

        $extrasLinea = [];
        $extrasIn = is_array($it['extras'] ?? null) ? $it['extras'] : [];
        if (count($extrasIn) > 0) {
            if (!$prod['tiene_extras']) json_error('El producto no admite extras.');
            foreach ($extrasIn as $ex) {
                $extraId = (int) ($ex['id'] ?? 0);
                $exQty = (int) ($ex['qty'] ?? 0);
                if ($extraId <= 0 || $exQty <= 0 || $exQty > 99) json_error('Extra inválido.');
                $stE = $pdo->prepare('SELECT nombre, precio FROM producto_extras WHERE id = ? AND producto_id = ?');
                $stE->execute([$extraId, $productoId]);
                $extra = $stE->fetch();
                if (!$extra) json_error('Uno de los extras ya no está disponible.');
                $extrasLinea[] = [
                    'nombre' => $extra['nombre'],
                    'precio' => (float) $extra['precio'],
                    'qty' => $exQty,
                ];
            }
        }

        $subLinea = $precio * $qty;
        foreach ($extrasLinea as $ex) {
            $subLinea += $ex['precio'] * $ex['qty'];
        }
        $subtotal += $subLinea;

        $lineas[] = [
            'producto_id' => $productoId,
            'nombre' => $prod['nombre'],
            'precio' => $precio,
            'qty' => $qty,
            'sub' => round($subLinea, 2),
            'extras' => $extrasLinea,
            'opciones_texto' => $opcionesTexto,
            'dedicatoria' => $dedicatoria,
        ];
    }

    $subtotal = round($subtotal, 2);
    // El sales tax se aplica sobre subtotal + envío, con la tasa fija
    // configurada en el panel admin (editable en /admin/envio).
    $impuestoPct = $cfg['impuesto_pct'] !== null ? (float) $cfg['impuesto_pct'] : 0.0;
    $impuesto = round(($subtotal + $costoEnvio) * ($impuestoPct / 100), 2);
    // Comisión del método de pago manual (%) sobre el total antes de comisión
    $comision = round(($subtotal + $costoEnvio + $impuesto) * ($comisionPct / 100), 2);
    $total = round($subtotal + $costoEnvio + $impuesto + $comision, 2);

    $pdo->beginTransaction();
    try {
        $pdo->prepare(
            'INSERT INTO pedidos
               (cliente_nombre, cliente_apellido, cliente_email, cliente_telefono,
                tipo_entrega, direccion_envio, distancia_millas, costo_envio,
                subtotal, impuesto, comision, total, metodo_pago, metodo_manual, estado_pago)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $nombre, $apellido, $email, $telefono,
            $tipo, $direccion, $millas, $costoEnvio,
            $subtotal, $impuesto, $comision, $total,
            $esManual ? 'manual' : 'stripe',
            $metodoManual,
            $esManual ? 'por_verificar' : 'pendiente',
        ]);
        $pedidoId = (int) $pdo->lastInsertId();

        $stItem = $pdo->prepare(
            'INSERT INTO pedido_items
               (pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal, opciones_texto, dedicatoria)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stExtra = $pdo->prepare(
            'INSERT INTO pedido_item_extras (pedido_item_id, nombre_extra, precio_unitario, cantidad)
             VALUES (?, ?, ?, ?)'
        );
        foreach ($lineas as $l) {
            $stItem->execute([
                $pedidoId, $l['producto_id'], $l['nombre'], $l['precio'], $l['qty'], $l['sub'],
                $l['opciones_texto'], $l['dedicatoria'],
            ]);
            $itemId = (int) $pdo->lastInsertId();
            foreach ($l['extras'] as $ex) {
                $stExtra->execute([$itemId, $ex['nombre'], $ex['precio'], $ex['qty']]);
            }
        }
        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();
        json_error('No se pudo registrar el pedido. Intenta de nuevo.', 500);
    }

    // Correo "pago pendiente" al cliente (solo pago manual). Un fallo
    // de correo nunca rompe el pedido.
    if ($esManual) {
        $totalFmt = '$' . number_format($total, 2);
        $urlSeguimiento = SITE_URL . '/seguimiento?pedido=' . $pedidoId;
        $nombreEsc = htmlspecialchars($nombre, ENT_QUOTES, 'UTF-8');
        $metodosHtml = html_metodos_pago($total);
        $cuerpo = <<<HTML
      <p style="color:#555555;font-size:15px;line-height:1.7;">
        Hola $nombreEsc: tu pedido <strong>#$pedidoId</strong> quedó reservado.
        Para confirmarlo, realiza el pago de <strong style="color:#f5187e;">$totalFmt</strong>
        (algunos métodos suman su propia comisión, indicada abajo) con cualquiera de estos
        métodos y envíanos el comprobante por WhatsApp junto con tu número de pedido.
      </p>
      $metodosHtml
      <p style="color:#555555;font-size:15px;line-height:1.7;">
        Apenas verifiquemos tu pago te lo confirmaremos y empezaremos a preparar tu pedido.
        Puedes ver el estado en cualquier momento aquí:
        <a href="$urlSeguimiento" style="color:#f5187e;">Seguimiento de pedido</a>.
      </p>
      <p style="color:#999999;font-size:13px;line-height:1.6;border-top:1px solid #eeeeee;padding-top:14px;">
        Hi $nombreEsc: your order <strong>#$pedidoId</strong> is reserved. To confirm it, send the payment of
        <strong>$totalFmt</strong> (some methods add their own fee, shown above) using one of the methods
        above and send us the proof via WhatsApp with your order number. You can track your order
        <a href="$urlSeguimiento" style="color:#f5187e;">here</a>.
      </p>
      <p style="color:#b3893a;font-size:12.5px;line-height:1.6;background:#fff8e6;border-radius:8px;padding:10px 14px;margin-top:10px;">
        ¿No encuentras este correo la próxima vez? Revisa tu carpeta de spam o promociones. /
        Can't find our next email? Check your spam or promotions folder.
      </p>
HTML;
        enviar_correo(
            $email,
            "Pedido #$pedidoId reservado — pago pendiente / payment pending",
            plantilla_correo('Tu pedido está reservado — pago pendiente', $cuerpo)
        );
    }

    json_out([
        'ok' => true,
        'id' => $pedidoId,
        'subtotal' => $subtotal,
        'shipping' => $costoEnvio,
        'tax' => $impuesto,
        'fee' => $comision,
        'manualMethod' => $metodoManual,
        'manualMethodDetails' => $metodoManualDetalles,
        'total' => $total,
    ], 201);
}

// ---------- PUT: acciones del admin sobre un pedido ----------
// enviar          → marcar como enviado
// confirmar_pago  → pago manual verificado: por_verificar → pagado
// rechazar_pago   → no se pudo verificar el pago: por_verificar → rechazado
if ($metodo === 'PUT') {
    require_admin();
    $id = (int) ($_GET['id'] ?? 0);
    $accion = $_GET['action'] ?? '';
    if ($id <= 0) json_error('Petición inválida.');

    if ($accion === 'enviar') {
        db()->prepare("UPDATE pedidos SET estado_pedido = 'enviado' WHERE id = ?")->execute([$id]);
        json_out(['ok' => true]);
    }

    if ($accion === 'confirmar_pago') {
        $st = db()->prepare("UPDATE pedidos SET estado_pago = 'pagado' WHERE id = ? AND estado_pago = 'por_verificar'");
        $st->execute([$id]);
        if ($st->rowCount() === 0) json_error('Este pedido no está esperando verificación de pago.', 409);

        // Correo "pago confirmado" al cliente (un fallo no rompe la acción)
        $stP = db()->prepare('SELECT cliente_nombre, cliente_email, total FROM pedidos WHERE id = ?');
        $stP->execute([$id]);
        if ($p = $stP->fetch()) {
            $nombreEsc = htmlspecialchars($p['cliente_nombre'], ENT_QUOTES, 'UTF-8');
            $totalFmt = '$' . number_format((float) $p['total'], 2);
            $urlSeguimiento = SITE_URL . '/seguimiento?pedido=' . $id;
            $cuerpo = <<<HTML
      <p style="color:#555555;font-size:15px;line-height:1.7;">
        Hola $nombreEsc: recibimos tu pago de <strong style="color:#f5187e;">$totalFmt</strong> y tu pedido
        <strong>#$id</strong> quedó confirmado. Ya estamos preparándolo con flores frescas y te
        contactaremos para coordinar la entrega.
      </p>
      <p style="color:#555555;font-size:15px;line-height:1.7;">
        Puedes ver el estado de tu pedido aquí:
        <a href="$urlSeguimiento" style="color:#f5187e;">Seguimiento de pedido</a>.
      </p>
      <p style="color:#999999;font-size:13px;line-height:1.6;border-top:1px solid #eeeeee;padding-top:14px;">
        Hi $nombreEsc: we received your payment of <strong>$totalFmt</strong> and your order <strong>#$id</strong>
        is confirmed. We are preparing it and will contact you to coordinate the delivery.
        Track your order <a href="$urlSeguimiento" style="color:#f5187e;">here</a>.
      </p>
      <p style="color:#b3893a;font-size:12.5px;line-height:1.6;background:#fff8e6;border-radius:8px;padding:10px 14px;margin-top:10px;">
        Si no encuentras nuestros correos, revisa tu carpeta de spam o promociones. /
        If you can't find our emails, check your spam or promotions folder.
      </p>
HTML;
            enviar_correo(
                $p['cliente_email'],
                "Pago confirmado — pedido #$id / payment confirmed",
                plantilla_correo('¡Tu pago fue confirmado!', $cuerpo)
            );
        }

        json_out(['ok' => true]);
    }

    if ($accion === 'rechazar_pago') {
        $st = db()->prepare("UPDATE pedidos SET estado_pago = 'rechazado', estado_pedido = 'cancelado' WHERE id = ? AND estado_pago = 'por_verificar'");
        $st->execute([$id]);
        if ($st->rowCount() === 0) json_error('Este pedido no está esperando verificación de pago.', 409);
        json_out(['ok' => true]);
    }

    json_error('Petición inválida.');
}

json_error('Método no permitido.', 405);
