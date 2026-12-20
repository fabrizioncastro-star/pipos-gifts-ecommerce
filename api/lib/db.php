<?php
// Núcleo compartido del API: conexión PDO, sesión segura, respuestas
// JSON, rate limiting y guardado seguro de imágenes.
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// No mostrar errores PHP al cliente (se registran en el log del hosting)
ini_set('display_errors', '0');
error_reporting(E_ALL);

// ---------- Sesión segura (cookies HttpOnly + SameSite) ----------
function iniciar_sesion(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_name('pipos_admin');
    session_start();
}

// ---------- Conexión (consultas SIEMPRE preparadas) ----------
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
        } catch (PDOException $e) {
            json_error('No se pudo conectar a la base de datos. Revisa api/config.php.', 500);
        }
    }
    return $pdo;
}

// ---------- Respuestas JSON ----------
function json_out($data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_error(string $mensaje, int $status = 400): void
{
    json_out(['error' => $mensaje], $status);
}

function body_json(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw !== false ? $raw : '', true);
    return is_array($data) ? $data : [];
}

// ---------- Autorización ----------
function require_admin(): void
{
    iniciar_sesion();
    if (empty($_SESSION['admin_id'])) {
        json_error('No autorizado.', 401);
    }
}

// ---------- Rate limiting simple por IP (archivos en api/tmp) ----------
function rate_limit(string $clave, int $maxIntentos, int $ventanaSegundos): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $dir = __DIR__ . '/../tmp';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $archivo = $dir . '/rl_' . $clave . '_' . md5($ip) . '.json';
    $ahora = time();

    $datos = null;
    if (is_file($archivo)) {
        $datos = json_decode((string) file_get_contents($archivo), true);
    }
    if (!is_array($datos) || ($ahora - ($datos['inicio'] ?? 0)) > $ventanaSegundos) {
        $datos = ['inicio' => $ahora, 'n' => 0];
    }
    $datos['n']++;
    @file_put_contents($archivo, json_encode($datos));

    if ($datos['n'] > $maxIntentos) {
        json_error('Demasiados intentos. Espera unos minutos e intenta de nuevo.', 429);
    }
}

// ---------- Guardado seguro de imágenes ----------
// Acepta data URLs base64 (imágenes nuevas desde el panel) o rutas ya
// guardadas previamente (al editar sin cambiar la foto).
// Valida el contenido real del archivo, no solo la extensión.
function guardar_imagen(string $dato, string $carpeta): string
{
    // Ruta ya existente en uploads → se conserva tal cual
    if (preg_match('#^/api/uploads/[a-z]+/[A-Fa-f0-9]+\.(jpg|png|webp)$#', $dato)) {
        return $dato;
    }

    if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', $dato)) {
        json_error('Formato de imagen no permitido (solo JPG, PNG o WebP).');
    }

    $bin = base64_decode(substr($dato, strpos($dato, ',') + 1), true);
    if ($bin === false || strlen($bin) === 0) {
        json_error('Imagen corrupta.');
    }
    if (strlen($bin) > 3 * 1024 * 1024) {
        json_error('Imagen demasiado grande (máx. 3 MB).');
    }

    $info = @getimagesizefromstring($bin);
    if ($info === false) {
        json_error('El archivo no es una imagen válida.');
    }
    $extensiones = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $ext = $extensiones[$info['mime']] ?? null;
    if ($ext === null) {
        json_error('Tipo de imagen no permitido.');
    }

    $carpeta = preg_replace('/[^a-z]/', '', $carpeta); // sin path traversal
    $dir = __DIR__ . '/../uploads/' . $carpeta;
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }

    // Nombre aleatorio: nunca se usa el nombre original del archivo
    $nombre = bin2hex(random_bytes(12)) . '.' . $ext;
    if (file_put_contents($dir . '/' . $nombre, $bin) === false) {
        json_error('No se pudo guardar la imagen en el servidor.', 500);
    }

    return '/api/uploads/' . $carpeta . '/' . $nombre;
}

// ---------- Validadores pequeños ----------
function texto_requerido($valor, int $max, string $campo): string
{
    if (!is_string($valor)) {
        json_error("El campo \"$campo\" es obligatorio.");
    }
    $valor = trim($valor);
    if ($valor === '' || mb_strlen($valor) > $max) {
        json_error("El campo \"$campo\" es obligatorio (máx. $max caracteres).");
    }
    return $valor;
}

function numero_requerido($valor, float $min, float $max, string $campo): float
{
    if (!is_numeric($valor)) {
        json_error("El campo \"$campo\" debe ser un número.");
    }
    $n = (float) $valor;
    if ($n < $min || $n > $max) {
        json_error("El campo \"$campo\" está fuera de rango.");
    }
    return $n;
}
