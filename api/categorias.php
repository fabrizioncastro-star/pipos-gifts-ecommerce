<?php
// Categorías de productos.
// GET             → lista pública [{id, name}]
// POST {name}     → crear (admin)
// PUT ?id=N {name}→ renombrar (admin)
// DELETE ?id=N    → eliminar (admin; los productos quedan sin categoría)
require_once __DIR__ . '/lib/db.php';

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $filas = db()->query('SELECT id, nombre FROM categorias ORDER BY id')->fetchAll();
    json_out(array_map(fn($c) => ['id' => (int) $c['id'], 'name' => $c['nombre']], $filas));
}

if ($metodo === 'POST') {
    require_admin();
    $b = body_json();
    $nombre = texto_requerido($b['name'] ?? null, 100, 'nombre');

    try {
        db()->prepare('INSERT INTO categorias (nombre) VALUES (?)')->execute([$nombre]);
    } catch (PDOException $e) {
        json_error('Ya existe una categoría con ese nombre.');
    }
    json_out(['id' => (int) db()->lastInsertId(), 'name' => $nombre], 201);
}

if ($metodo === 'PUT') {
    require_admin();
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) json_error('Falta el id de la categoría.');
    $b = body_json();
    $nombre = texto_requerido($b['name'] ?? null, 100, 'nombre');

    $st = db()->prepare('SELECT id FROM categorias WHERE id = ?');
    $st->execute([$id]);
    if (!$st->fetch()) json_error('Categoría no encontrada.', 404);

    try {
        db()->prepare('UPDATE categorias SET nombre = ? WHERE id = ?')->execute([$nombre, $id]);
    } catch (PDOException $e) {
        json_error('Ya existe una categoría con ese nombre.');
    }
    json_out(['id' => $id, 'name' => $nombre]);
}

if ($metodo === 'DELETE') {
    require_admin();
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) json_error('Falta el id de la categoría.');
    // Los productos asociados quedan con categoria_id = NULL (FK ON DELETE SET NULL)
    db()->prepare('DELETE FROM categorias WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}

json_error('Método no permitido.', 405);
