<?php
// Productos (CUS-04 a CUS-08).
// GET                → lista pública de productos activos (con imágenes y extras)
// POST               → crear producto (admin)
// PUT ?id=N          → actualizar producto (admin; acepta actualización parcial)
// DELETE ?id=N       → eliminar producto (admin)
require_once __DIR__ . '/lib/db.php';

$metodo = $_SERVER['REQUEST_METHOD'];

// ---------- Armar el JSON de un producto (formato del frontend) ----------
function producto_json(array $p, array $imagenes, array $extras, array $extraImgs): array
{
    $imgs = array_values(array_map(
        fn($i) => $i['imagen_url'],
        array_filter($imagenes, fn($i) => (int) $i['producto_id'] === (int) $p['id'])
    ));

    $exs = [];
    foreach ($extras as $e) {
        if ((int) $e['producto_id'] !== (int) $p['id']) {
            continue;
        }
        $exImgs = array_values(array_map(
            fn($i) => $i['imagen_url'],
            array_filter($extraImgs, fn($i) => (int) $i['extra_id'] === (int) $e['id'])
        ));
        $exs[] = [
            'id' => (int) $e['id'],
            'name' => $e['nombre'],
            'price' => (float) $e['precio'],
            'images' => $exImgs,
        ];
    }

    $opciones = [];
    if (!empty($p['opciones_json'])) {
        $dec = json_decode($p['opciones_json'], true);
        if (is_array($dec)) $opciones = $dec;
    }

    return [
        'id' => (int) $p['id'],
        'name' => $p['nombre'],
        'description' => $p['descripcion'] ?? '',
        'price' => (float) $p['precio'],
        'discountPercent' => $p['descuento_pct'] !== null ? (int) $p['descuento_pct'] : null,
        'isCombo' => (bool) $p['es_combo'],
        'categoryId' => $p['categoria_id'] !== null ? (int) $p['categoria_id'] : null,
        'hasExtras' => (bool) $p['tiene_extras'] && count($exs) > 0,
        'extras' => $exs,
        'options' => $opciones,
        'dedicationMaxWords' => $p['dedicatoria_max'] !== null ? (int) $p['dedicatoria_max'] : null,
        'images' => $imgs,
        'image' => $imgs[0] ?? '',
    ];
}

function cargar_productos(?int $soloId = null): array
{
    $pdo = db();
    if ($soloId !== null) {
        $st = $pdo->prepare('SELECT * FROM productos WHERE id = ?');
        $st->execute([$soloId]);
        $productos = $st->fetchAll();
    } else {
        $productos = $pdo->query('SELECT * FROM productos WHERE activo = 1 ORDER BY id')->fetchAll();
    }
    $imagenes = $pdo->query('SELECT producto_id, imagen_url FROM producto_imagenes ORDER BY producto_id, orden')->fetchAll();
    $extras = $pdo->query('SELECT id, producto_id, nombre, precio FROM producto_extras ORDER BY id')->fetchAll();
    $extraImgs = $pdo->query('SELECT extra_id, imagen_url FROM extra_imagenes ORDER BY extra_id, orden')->fetchAll();

    return array_map(fn($p) => producto_json($p, $imagenes, $extras, $extraImgs), $productos);
}

// ---------- Validación + guardado de imágenes de una petición ----------
function validar_producto(array $b, bool $esParcial): array
{
    $out = [];
    if (!$esParcial || array_key_exists('name', $b)) {
        $out['nombre'] = texto_requerido($b['name'] ?? null, 150, 'nombre');
    }
    if (!$esParcial || array_key_exists('price', $b)) {
        $out['precio'] = numero_requerido($b['price'] ?? null, 0, 99999, 'precio');
    }
    if (array_key_exists('description', $b)) {
        $d = is_string($b['description']) ? trim($b['description']) : '';
        if (mb_strlen($d) > 5000) json_error('La descripción es demasiado larga.');
        $out['descripcion'] = $d;
    }
    if (array_key_exists('discountPercent', $b)) {
        $pct = $b['discountPercent'];
        if ($pct === null || $pct === '' ) {
            $out['descuento_pct'] = null;
        } else {
            $out['descuento_pct'] = (int) numero_requerido($pct, 1, 90, 'descuento');
        }
    }
    if (array_key_exists('isCombo', $b)) {
        $out['es_combo'] = !empty($b['isCombo']) ? 1 : 0;
    }
    if (array_key_exists('categoryId', $b)) {
        $out['categoria_id'] = $b['categoryId'] === null || $b['categoryId'] === '' ? null : (int) $b['categoryId'];
    }
    if (array_key_exists('hasExtras', $b)) {
        $out['tiene_extras'] = !empty($b['hasExtras']) ? 1 : 0;
    }
    // Opciones sin costo: [{name:"Color", choices:["Rojo","Rosado"]}]
    if (array_key_exists('options', $b)) {
        $grupos = is_array($b['options']) ? $b['options'] : [];
        if (count($grupos) > 10) json_error('Demasiados grupos de opciones (máx. 10).');
        $limpios = [];
        foreach ($grupos as $g) {
            $nombre = texto_requerido($g['name'] ?? null, 100, 'nombre de la opción');
            $valores = is_array($g['choices'] ?? null) ? $g['choices'] : [];
            $valores = array_values(array_filter(array_map(
                fn($v) => is_string($v) ? trim($v) : '',
                $valores
            ), fn($v) => $v !== '' && mb_strlen($v) <= 100));
            if (count($valores) < 1 || count($valores) > 20) {
                json_error("La opción \"$nombre\" necesita entre 1 y 20 valores.");
            }
            $limpios[] = ['name' => $nombre, 'choices' => $valores];
        }
        $out['opciones_json'] = count($limpios) > 0 ? json_encode($limpios, JSON_UNESCAPED_UNICODE) : null;
    }
    // Dedicatoria: límite de palabras (null = no permitida)
    if (array_key_exists('dedicationMaxWords', $b)) {
        $max = $b['dedicationMaxWords'];
        if ($max === null || $max === '' || (int) $max <= 0) {
            $out['dedicatoria_max'] = null;
        } else {
            $out['dedicatoria_max'] = (int) numero_requerido($max, 1, 500, 'límite de palabras');
        }
    }
    return $out;
}

function guardar_imagenes_producto(PDO $pdo, int $productoId, array $imagenes): void
{
    if (count($imagenes) < 1 || count($imagenes) > 8) {
        json_error('El producto necesita entre 1 y 8 imágenes.');
    }
    $pdo->prepare('DELETE FROM producto_imagenes WHERE producto_id = ?')->execute([$productoId]);
    $st = $pdo->prepare('INSERT INTO producto_imagenes (producto_id, imagen_url, orden) VALUES (?, ?, ?)');
    foreach (array_values($imagenes) as $orden => $img) {
        if (!is_string($img)) json_error('Imagen inválida.');
        $st->execute([$productoId, guardar_imagen($img, 'productos'), $orden]);
    }
}

function guardar_extras_producto(PDO $pdo, int $productoId, array $extras): void
{
    if (count($extras) > 20) json_error('Demasiados extras.');
    $pdo->prepare('DELETE FROM producto_extras WHERE producto_id = ?')->execute([$productoId]);
    $stE = $pdo->prepare('INSERT INTO producto_extras (producto_id, nombre, precio) VALUES (?, ?, ?)');
    $stI = $pdo->prepare('INSERT INTO extra_imagenes (extra_id, imagen_url, orden) VALUES (?, ?, ?)');
    foreach ($extras as $e) {
        $nombre = texto_requerido($e['name'] ?? null, 100, 'nombre del extra');
        $precio = numero_requerido($e['price'] ?? null, 0, 9999, 'precio del extra');
        $stE->execute([$productoId, $nombre, $precio]);
        $extraId = (int) $pdo->lastInsertId();
        $imgs = is_array($e['images'] ?? null) ? array_slice($e['images'], 0, 4) : [];
        foreach (array_values($imgs) as $orden => $img) {
            if (!is_string($img)) continue;
            $stI->execute([$extraId, guardar_imagen($img, 'extras'), $orden]);
        }
    }
}

// =====================  RUTEO  =====================

if ($metodo === 'GET') {
    json_out(cargar_productos());
}

if ($metodo === 'POST') {
    require_admin();
    $b = body_json();
    $campos = validar_producto($b, false);

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $pdo->prepare(
            'INSERT INTO productos
               (categoria_id, nombre, descripcion, precio, descuento_pct, es_combo,
                tiene_extras, opciones_json, dedicatoria_max)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $campos['categoria_id'] ?? null,
            $campos['nombre'],
            $campos['descripcion'] ?? '',
            $campos['precio'],
            $campos['descuento_pct'] ?? null,
            $campos['es_combo'] ?? 0,
            $campos['tiene_extras'] ?? 0,
            $campos['opciones_json'] ?? null,
            $campos['dedicatoria_max'] ?? null,
        ]);
        $id = (int) $pdo->lastInsertId();

        guardar_imagenes_producto($pdo, $id, is_array($b['images'] ?? null) ? $b['images'] : []);
        if (!empty($campos['tiene_extras'])) {
            guardar_extras_producto($pdo, $id, is_array($b['extras'] ?? null) ? $b['extras'] : []);
        }
        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();
        json_error('No se pudo guardar el producto.', 500);
    }
    json_out(cargar_productos($id)[0], 201);
}

if ($metodo === 'PUT') {
    require_admin();
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) json_error('Falta el id del producto.');

    $st = db()->prepare('SELECT id FROM productos WHERE id = ?');
    $st->execute([$id]);
    if (!$st->fetch()) json_error('Producto no encontrado.', 404);

    $b = body_json();
    $campos = validar_producto($b, true);

    $pdo = db();
    $pdo->beginTransaction();
    try {
        if ($campos) {
            $sets = [];
            $vals = [];
            foreach ($campos as $col => $val) {
                $sets[] = "$col = ?";
                $vals[] = $val;
            }
            $vals[] = $id;
            $pdo->prepare('UPDATE productos SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($vals);
        }
        if (array_key_exists('images', $b) && is_array($b['images'])) {
            guardar_imagenes_producto($pdo, $id, $b['images']);
        }
        if (array_key_exists('extras', $b) && is_array($b['extras'])) {
            guardar_extras_producto($pdo, $id, $b['extras']);
        }
        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();
        json_error('No se pudo actualizar el producto.', 500);
    }
    json_out(cargar_productos($id)[0]);
}

if ($metodo === 'DELETE') {
    require_admin();
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) json_error('Falta el id del producto.');
    db()->prepare('DELETE FROM productos WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}

json_error('Método no permitido.', 405);
