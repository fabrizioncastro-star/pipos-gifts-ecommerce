<?php
// Cliente SMTP mínimo (sin Composer) para enviar correo autenticado a
// través del servidor de Hostinger (smtp.hostinger.com, puerto 465 SSL).
// Se usa solo si las constantes SMTP_* están definidas en config.php;
// si no, correo.php recurre a mail() como antes.
declare(strict_types=1);

function smtp_configurado(): bool
{
    return defined('SMTP_HOST') && SMTP_HOST !== ''
        && defined('SMTP_USER') && SMTP_USER !== ''
        && defined('SMTP_PASS') && SMTP_PASS !== '';
}

// Lee la respuesta del servidor (maneja respuestas multilínea "250-...")
function smtp_leer($con): string
{
    $linea = '';
    while (($l = fgets($con, 512)) !== false) {
        $linea = $l;
        if (!isset($l[3]) || $l[3] !== '-') break; // "250 " = última línea
    }
    return $linea;
}

function smtp_comando($con, string $cmd, array $codigosOk): bool
{
    fwrite($con, $cmd . "\r\n");
    $resp = smtp_leer($con);
    return in_array((int) substr($resp, 0, 3), $codigosOk, true);
}

// Envía un correo HTML por SMTP. Devuelve false ante cualquier fallo
// (nunca lanza excepciones hacia el flujo del pedido).
function smtp_enviar(string $para, string $asuntoCodificado, string $html, string $deNombre, string $replyTo): bool
{
    $host = SMTP_HOST;
    $puerto = defined('SMTP_PORT') ? (int) SMTP_PORT : 465;

    $con = @stream_socket_client(
        "ssl://$host:$puerto",
        $errno,
        $error,
        15,
        STREAM_CLIENT_CONNECT
    );
    if (!$con) return false;
    stream_set_timeout($con, 15);

    try {
        if ((int) substr(smtp_leer($con), 0, 3) !== 220) return false;
        if (!smtp_comando($con, 'EHLO ' . (parse_url(SITE_URL, PHP_URL_HOST) ?: 'localhost'), [250])) return false;
        if (!smtp_comando($con, 'AUTH LOGIN', [334])) return false;
        if (!smtp_comando($con, base64_encode(SMTP_USER), [334])) return false;
        if (!smtp_comando($con, base64_encode(SMTP_PASS), [235])) return false;
        if (!smtp_comando($con, 'MAIL FROM:<' . SMTP_USER . '>', [250])) return false;
        if (!smtp_comando($con, "RCPT TO:<$para>", [250, 251])) return false;
        if (!smtp_comando($con, 'DATA', [354])) return false;

        $deCodificado = '=?UTF-8?B?' . base64_encode($deNombre) . '?=';
        $cabeceras = [
            'Date: ' . date('r'),
            "From: $deCodificado <" . SMTP_USER . '>',
            "To: <$para>",
            "Subject: $asuntoCodificado",
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
        ];
        if ($replyTo !== '') {
            $cabeceras[] = "Reply-To: $replyTo";
        }

        // Protección contra "dot-stuffing": una línea que empiece con "."
        // terminaría el mensaje antes de tiempo.
        $cuerpo = preg_replace('/^\./m', '..', $html);
        $mensaje = implode("\r\n", $cabeceras) . "\r\n\r\n" . $cuerpo . "\r\n.";
        if (!smtp_comando($con, $mensaje, [250])) return false;

        smtp_comando($con, 'QUIT', [221]);
        return true;
    } catch (Throwable $e) {
        return false;
    } finally {
        fclose($con);
    }
}
