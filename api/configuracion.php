<?php
// Configuración de la tienda (tarifas de envío + tax + datos del negocio).
// GET → público (el checkout necesita las tarifas y el sitio los datos)
// PUT → admin; body {shipping:{baseRate, perMileRate, taxPercent}} y/o {store:{...}}
require_once __DIR__ . '/lib/db.php';

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $envio = db()->query('SELECT tarifa_base, costo_por_milla, impuesto_pct FROM configuracion_envio WHERE id = 1')->fetch();
    $tienda = db()->query('SELECT * FROM configuracion_tienda WHERE id = 1')->fetch();
    $pagos = db()->query('SELECT * FROM configuracion_pagos WHERE id = 1')->fetch();

    $metodos = [];
    if ($pagos && !empty($pagos['metodos_json'])) {
        $dec = json_decode($pagos['metodos_json'], true);
        if (is_array($dec)) $metodos = $dec;
    }

    // Los datos de cuenta (Zelle, Western Union...) son sensibles: un
    // visitante que aún no compró solo ve el nombre del método y la
    // comisión (para elegir), nunca los datos de cobro. El admin logueado
    // sí los ve, porque necesita editarlos en el panel. El cliente que
    // ya generó un pedido los recibe por otra vía (respuesta de pedidos.php).
    iniciar_sesion();
    $esAdmin = !empty($_SESSION['admin_id']);
    if (!$esAdmin) {
        $metodos = array_map(fn($m) => ['name' => $m['name'] ?? '', 'feePercent' => $m['feePercent'] ?? 0], $metodos);
    }

    json_out([
        'shipping' => [
            'baseRate' => $envio ? (float) $envio['tarifa_base'] : 10.0,
            'perMileRate' => $envio ? (float) $envio['costo_por_milla'] : 5.0,
            'taxPercent' => $envio && $envio['impuesto_pct'] !== null ? (float) $envio['impuesto_pct'] : 0,
        ],
        'store' => $tienda ? [
            'address' => $tienda['direccion'],
            'phone' => $tienda['telefono'],
            'email' => $tienda['email'],
            'instagram' => $tienda['instagram_url'] ?? '',
            'facebook' => $tienda['facebook_url'] ?? '',
            'tiktok' => $tienda['tiktok_url'] ?? '',
            'mapQuery' => $tienda['direccion'],
            'lat' => (float) $tienda['lat'],
            'lng' => (float) $tienda['lng'],
        ] : null,
        'payments' => [
            'cardEnabled' => $pagos ? (bool) $pagos['tarjeta_activa'] : false,
            'manualEnabled' => $pagos ? (bool) $pagos['manual_activo'] : true,
            'methods' => $metodos,
        ],
    ]);
}

if ($metodo === 'PUT') {
    require_admin();
    $b = body_json();

    if (is_array($b['shipping'] ?? null)) {
        $base = numero_requerido($b['shipping']['baseRate'] ?? null, 0, 9999, 'tarifa base');
        $milla = numero_requerido($b['shipping']['perMileRate'] ?? null, 0, 9999, 'costo por milla');
        $taxIn = $b['shipping']['taxPercent'] ?? 0;
        $tax = ($taxIn === null || $taxIn === '') ? null : numero_requerido($taxIn, 0, 25, 'sales tax');

        db()->prepare('UPDATE configuracion_envio SET tarifa_base = ?, costo_por_milla = ?, impuesto_pct = ? WHERE id = 1')
            ->execute([$base, $milla, $tax]);
    }

    if (is_array($b['store'] ?? null)) {
        $s = $b['store'];
        $direccion = texto_requerido($s['address'] ?? null, 255, 'dirección');
        $telefono = texto_requerido($s['phone'] ?? null, 30, 'teléfono');
        $email = texto_requerido($s['email'] ?? null, 150, 'correo');
        $instagram = is_string($s['instagram'] ?? null) ? trim($s['instagram']) : '';
        if (mb_strlen($instagram) > 255) json_error('URL de Instagram demasiado larga.');
        $facebook = is_string($s['facebook'] ?? null) ? trim($s['facebook']) : '';
        if (mb_strlen($facebook) > 255) json_error('URL de Facebook demasiado larga.');
        $tiktok = is_string($s['tiktok'] ?? null) ? trim($s['tiktok']) : '';
        if (mb_strlen($tiktok) > 255) json_error('URL de TikTok demasiado larga.');
        $lat = numero_requerido($s['lat'] ?? null, -90, 90, 'latitud');
        $lng = numero_requerido($s['lng'] ?? null, -180, 180, 'longitud');

        db()->prepare(
            'UPDATE configuracion_tienda
             SET direccion = ?, telefono = ?, email = ?, instagram_url = ?, facebook_url = ?, tiktok_url = ?, lat = ?, lng = ?
             WHERE id = 1'
        )->execute([$direccion, $telefono, $email, $instagram, $facebook, $tiktok, $lat, $lng]);
    }

    if (is_array($b['payments'] ?? null)) {
        $p = $b['payments'];
        $tarjeta = !empty($p['cardEnabled']) ? 1 : 0;
        $manual = !empty($p['manualEnabled']) ? 1 : 0;

        $metodosIn = is_array($p['methods'] ?? null) ? $p['methods'] : [];
        if (count($metodosIn) > 10) json_error('Demasiados métodos de pago (máx. 10).');
        $metodos = [];
        $nombresVistos = [];
        foreach ($metodosIn as $m) {
            $nombre = texto_requerido($m['name'] ?? null, 50, 'nombre del método');
            if (in_array(mb_strtolower($nombre), $nombresVistos, true)) {
                json_error("Hay dos métodos con el nombre \"$nombre\".");
            }
            $nombresVistos[] = mb_strtolower($nombre);
            $datos = is_string($m['details'] ?? null) ? trim($m['details']) : '';
            if (mb_strlen($datos) > 500) json_error('Los datos de un método son demasiado largos.');
            // Comisión opcional en % (0 = sin comisión), editable en el panel
            $feeIn = $m['feePercent'] ?? 0;
            $fee = ($feeIn === null || $feeIn === '') ? 0.0
                : (float) numero_requerido($feeIn, 0, 50, 'comisión');
            $metodos[] = ['name' => $nombre, 'details' => $datos, 'feePercent' => $fee];
        }
        if ($manual && count($metodos) === 0) {
            json_error('Agrega al menos un método de pago manual o desactívalo.');
        }

        db()->prepare('UPDATE configuracion_pagos SET tarjeta_activa = ?, manual_activo = ?, metodos_json = ? WHERE id = 1')
            ->execute([$tarjeta, $manual, json_encode($metodos, JSON_UNESCAPED_UNICODE)]);
    }

    json_out(['ok' => true]);
}

json_error('Método no permitido.', 405);
