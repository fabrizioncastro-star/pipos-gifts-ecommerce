<?php
// Prueba de envío de correo (solo admin, para diagnóstico).
// GET ?para=tu@correo.com → intenta enviar un correo de prueba y
// devuelve si el servidor lo aceptó. Útil para verificar la
// configuración SMTP después de llenar SMTP_USER/SMTP_PASS.
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/correo.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_error('Método no permitido.', 405);
}

require_admin();
rate_limit('prueba_correo', 10, 600);

$para = is_string($_GET['para'] ?? null) ? trim($_GET['para']) : '';
if (!filter_var($para, FILTER_VALIDATE_EMAIL)) {
    json_error('Pasa un correo válido: prueba-correo.php?para=tu@correo.com');
}

$cuerpo = <<<HTML
      <p style="color:#555555;font-size:15px;line-height:1.7;">
        Este es un correo de prueba de la tienda. Si lo estás leyendo,
        el envío de correos está funcionando correctamente.
      </p>
HTML;

$ok = enviar_correo($para, 'Correo de prueba — Pipo\'s Flowers & Gifts', plantilla_correo('Correo de prueba', $cuerpo));

json_out([
    'enviado' => $ok,
    'via' => smtp_configurado() ? 'smtp' : 'mail()',
    'nota' => $ok
        ? 'El servidor aceptó el correo. Revisa la bandeja (y spam) en 1-2 minutos.'
        : 'El envío falló. Verifica SMTP_USER y SMTP_PASS en config.php.',
]);
