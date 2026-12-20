<?php
// ============================================================
// INSTALADOR DE UN SOLO USO — crea el primer usuario del panel.
// Solo funciona si NO existe ningún administrador todavía; después
// de crear el usuario, esta página queda inservible (y puedes
// borrar este archivo del servidor si quieres).
// ============================================================
require_once __DIR__ . '/config.php';

ini_set('display_errors', '0');
header('Content-Type: text/html; charset=utf-8');

function conexion(): ?PDO
{
    try {
        return new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
    } catch (PDOException $e) {
        return null;
    }
}

$mensaje = '';
$tipo = '';
$pdo = conexion();

if ($pdo === null) {
    $mensaje = 'No se pudo conectar a la base de datos. Revisa las credenciales en api/config.php y que ya hayas importado schema.sql.';
    $tipo = 'error';
} else {
    $yaInstalado = (int) $pdo->query('SELECT COUNT(*) FROM admin_usuarios')->fetchColumn() > 0;

    if ($yaInstalado) {
        $mensaje = 'El panel ya está instalado. Entra en /admin/login con tu usuario. Por seguridad, puedes eliminar este archivo (api/instalar.php) del servidor.';
        $tipo = 'ok';
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $usuario = trim($_POST['usuario'] ?? '');
        $nombre = trim($_POST['nombre'] ?? '');
        $pass1 = $_POST['password'] ?? '';
        $pass2 = $_POST['password2'] ?? '';

        if ($usuario === '' || mb_strlen($usuario) > 50 || $nombre === '' || mb_strlen($nombre) > 120) {
            $mensaje = 'Completa el usuario y el nombre.';
            $tipo = 'error';
        } elseif (mb_strlen($pass1) < 10) {
            $mensaje = 'La contraseña debe tener al menos 10 caracteres.';
            $tipo = 'error';
        } elseif ($pass1 !== $pass2) {
            $mensaje = 'Las contraseñas no coinciden.';
            $tipo = 'error';
        } else {
            $st = $pdo->prepare('INSERT INTO admin_usuarios (usuario, password_hash, nombre_completo) VALUES (?, ?, ?)');
            $st->execute([$usuario, password_hash($pass1, PASSWORD_DEFAULT), $nombre]);
            $mensaje = '¡Listo! Usuario administrador creado. Ya puedes entrar en /admin/login. Por seguridad, elimina este archivo (api/instalar.php) del servidor.';
            $tipo = 'ok';
            $yaInstalado = true;
        }
    }
}
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Instalación — Pipo's Admin</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: linear-gradient(135deg, #8e1e4a, #f5187e);
           min-height: 100vh; display: flex; align-items: center; justify-content: center; margin: 0; }
    .card { background: #fff; border-radius: 16px; padding: 40px; max-width: 420px; width: 92%;
            box-shadow: 0 20px 50px rgba(0,0,0,.25); }
    h1 { color: #f5187e; font-family: Georgia, serif; text-align: center; margin: 0 0 6px; }
    p.sub { text-align: center; color: #777; font-size: 14px; margin: 0 0 24px; }
    label { display: block; font-size: 14px; font-weight: 600; color: #444; margin-bottom: 6px; }
    input { width: 100%; box-sizing: border-box; padding: 12px 14px; border: 1px solid #ddd;
            border-radius: 8px; margin-bottom: 16px; font-size: 15px; }
    button { width: 100%; background: #f5187e; color: #fff; border: 0; padding: 14px;
             border-radius: 24px; font-size: 16px; font-weight: 600; cursor: pointer; }
    .msg { padding: 14px; border-radius: 10px; font-size: 14px; margin-bottom: 18px; line-height: 1.5; }
    .msg.error { background: #fde2e2; color: #8a1f1f; }
    .msg.ok { background: #d4f4dd; color: #1e5e34; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Pipo's Admin</h1>
    <p class="sub">Instalación inicial del panel</p>

    <?php if ($mensaje): ?>
      <div class="msg <?= htmlspecialchars($tipo) ?>"><?= htmlspecialchars($mensaje) ?></div>
    <?php endif; ?>

    <?php if ($pdo !== null && !$yaInstalado): ?>
      <form method="post">
        <label>Usuario</label>
        <input type="text" name="usuario" maxlength="50" required>
        <label>Nombre completo</label>
        <input type="text" name="nombre" maxlength="120" required>
        <label>Contraseña (mínimo 10 caracteres)</label>
        <input type="password" name="password" minlength="10" required>
        <label>Repite la contraseña</label>
        <input type="password" name="password2" minlength="10" required>
        <button type="submit">Crear usuario administrador</button>
      </form>
    <?php endif; ?>
  </div>
</body>
</html>
