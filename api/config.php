<?php
// ============================================================
// CONFIGURACIÓN DE BASE DE DATOS — Pipo's Flowers & Gifts
//
// Rellena estos 4 valores con los datos que te da Hostinger al
// crear la base de datos MySQL (hPanel → Bases de datos):
//   - DB_NAME: nombre de la base (ej. u123456789_floreria)
//   - DB_USER: usuario de la base (ej. u123456789_app)
//   - DB_PASS: la contraseña que elegiste para ese usuario
//   - DB_HOST: casi siempre "localhost" en Hostinger
// ============================================================

// Si existe config.local.php (solo para pruebas en tu PC), se usa ese
// archivo y NO hace falta tocar los valores de abajo. A Hostinger se
// sube únicamente este config.php con los valores reales.
if (is_file(__DIR__ . '/config.local.php')) {
    require __DIR__ . '/config.local.php';
    return;
}

define('DB_HOST', 'localhost');
define('DB_NAME', 'tu_base');
define('DB_USER', 'tu_usuario');
define('DB_PASS', '');

// ============================================================
// STRIPE — pagos en línea
//
// Rellena estos 3 valores cuando el cliente te pase las llaves de
// su cuenta de Stripe (Developers → API keys, y Developers → Webhooks):
//   - STRIPE_SECRET_KEY: empieza con sk_test_... (pruebas) o sk_live_...
//   - STRIPE_PUBLISHABLE_KEY: empieza con pk_test_... o pk_live_...
//   - STRIPE_WEBHOOK_SECRET: empieza con whsec_..., se genera al crear
//     el endpoint de webhook en el dashboard de Stripe apuntando a
//     https://TU-DOMINIO/api/stripe-webhook.php
// Mientras queden así (vacíos), el checkout muestra un aviso claro en
// vez de intentar cobrar — no rompe el sitio.
// ============================================================
define('STRIPE_SECRET_KEY', '');
define('STRIPE_PUBLISHABLE_KEY', '');
define('STRIPE_WEBHOOK_SECRET', '');

// URL pública del sitio (sin barra final) — Stripe redirige aquí tras el pago
define('SITE_URL', 'https://CAMBIAR-TU-DOMINIO.com');

// ============================================================
// CORREO (SMTP) — para los avisos automáticos al cliente
//
// Los dominios temporales *.hostingersite.com NO entregan correos.
// Cuando tengas tu dominio real conectado:
//   1. hPanel → Correos → crea un buzón (ej. pedidos@tu-dominio.com)
//   2. Rellena estos 3 valores con ese buzón y su contraseña.
// Mientras queden vacíos, se intenta el envío básico con mail().
// ============================================================
define('SMTP_HOST', 'smtp.hostinger.com');
define('SMTP_PORT', 465);
define('SMTP_USER', '');   // ej. pedidos@tu-dominio.com
define('SMTP_PASS', '');   // la contraseña de ese buzón
