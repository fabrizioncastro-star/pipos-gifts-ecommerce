<?php
// Autenticación del panel admin (CUS-01 / CUS-02).
// GET  → ¿hay sesión activa?
// POST {action:'login', username, password} → inicia sesión
// POST {action:'logout'} → cierra sesión
require_once __DIR__ . '/lib/db.php';

iniciar_sesion();
$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    json_out(['authenticated' => !empty($_SESSION['admin_id'])]);
}

if ($metodo === 'POST') {
    $b = body_json();
    $accion = $b['action'] ?? 'login';

    if ($accion === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();
        json_out(['ok' => true]);
    }

    // Protección contra fuerza bruta: máx. 6 intentos por IP cada 15 min
    rate_limit('login', 6, 900);

    $usuario = texto_requerido($b['username'] ?? null, 50, 'usuario');
    $password = texto_requerido($b['password'] ?? null, 200, 'contraseña');

    $st = db()->prepare('SELECT id, password_hash FROM admin_usuarios WHERE usuario = ? AND activo = 1');
    $st->execute([$usuario]);
    $fila = $st->fetch();

    if (!$fila || !password_verify($password, $fila['password_hash'])) {
        // Mensaje genérico: no revelar si el usuario existe o no
        json_error('Usuario o contraseña incorrectos.', 401);
    }

    session_regenerate_id(true);
    $_SESSION['admin_id'] = (int) $fila['id'];

    db()->prepare('UPDATE admin_usuarios SET ultimo_login = NOW() WHERE id = ?')
        ->execute([$fila['id']]);

    json_out(['ok' => true]);
}

json_error('Método no permitido.', 405);
