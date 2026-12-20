<?php
// Envío de correos transaccionales con mail() de PHP (funciona en el
// hosting compartido de Hostinger sin dependencias externas).
//
// El remitente es no-reply@<dominio del sitio> — Hostinger firma el
// correo con SPF/DKIM del dominio alojado, lo que evita el spam mejor
// que usar un Gmail como remitente. El Reply-To es el correo real de
// la tienda, así el cliente puede responder directamente.
//
// IMPORTANTE: un fallo de correo NUNCA debe romper el pedido — todas
// las llamadas devuelven bool y los errores se silencian.
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/smtp.php';

function enviar_correo(string $para, string $asunto, string $htmlCuerpo): bool
{
    if (!filter_var($para, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    try {
        $tienda = db()->query('SELECT nombre_negocio, email FROM configuracion_tienda WHERE id = 1')->fetch();
    } catch (Throwable $e) {
        $tienda = null;
    }
    $nombreTienda = $tienda['nombre_negocio'] ?? "Pipo's Flowers & Gifts";
    $replyTo = $tienda['email'] ?? '';
    if ($replyTo !== '' && !filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $replyTo = '';
    }

    $asuntoCodificado = '=?UTF-8?B?' . base64_encode($asunto) . '?=';

    // Preferido: SMTP autenticado (buzón real del dominio en Hostinger).
    // Los dominios temporales *.hostingersite.com no entregan con mail().
    if (smtp_configurado()) {
        return smtp_enviar($para, $asuntoCodificado, $htmlCuerpo, $nombreTienda, $replyTo);
    }

    // Respaldo: mail() de PHP (solo confiable con dominio propio).
    $dominio = parse_url(SITE_URL, PHP_URL_HOST) ?: 'localhost';
    $dominio = preg_replace('/^www\./', '', $dominio);
    $from = 'no-reply@' . $dominio;
    $fromCodificado = '=?UTF-8?B?' . base64_encode($nombreTienda) . '?=';

    $cabeceras = [
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        "From: $fromCodificado <$from>",
    ];
    if ($replyTo !== '') {
        $cabeceras[] = "Reply-To: $replyTo";
    }

    return @mail($para, $asuntoCodificado, $htmlCuerpo, implode("\r\n", $cabeceras));
}

// Plantilla HTML simple con los colores de la marca (todo inline, sin
// imágenes externas, para máxima compatibilidad con clientes de correo).
function plantilla_correo(string $titulo, string $cuerpoHtml): string
{
    $tituloEsc = htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8');
    return <<<HTML
<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:0;background:#faf5f7;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px;">
    <div style="background:#f5187e;border-radius:14px 14px 0 0;padding:22px;text-align:center;">
      <span style="color:#ffffff;font-size:22px;font-weight:bold;">Pipo's Flowers &amp; Gifts</span>
    </div>
    <div style="background:#ffffff;border-radius:0 0 14px 14px;padding:28px 26px;">
      <h1 style="color:#3a3a3a;font-size:21px;margin:0 0 16px;">$tituloEsc</h1>
      $cuerpoHtml
    </div>
    <p style="color:#b0a5aa;font-size:12px;text-align:center;margin-top:16px;">
      Este es un correo automático. / This is an automated email.
    </p>
  </div>
</body>
</html>
HTML;
}

// Bloque HTML con TODOS los métodos de pago manuales configurados en el
// panel — el cliente ya no elige uno solo en el checkout, así que aquí
// ve los datos de los tres para pagar con el que prefiera. Si se pasa
// $baseTotal (el total SIN comisión), cada método con comisión propia
// muestra también su monto exacto ya con esa comisión sumada.
function html_metodos_pago(?float $baseTotal = null): string
{
    try {
        $cfg = db()->query('SELECT metodos_json FROM configuracion_pagos WHERE id = 1')->fetch();
        $metodos = $cfg ? json_decode($cfg['metodos_json'] ?? '[]', true) : [];
    } catch (Throwable $e) {
        $metodos = [];
    }
    if (!is_array($metodos) || count($metodos) === 0) {
        return '';
    }

    $html = '';
    foreach ($metodos as $m) {
        $nombre = htmlspecialchars($m['name'] ?? '', ENT_QUOTES, 'UTF-8');
        $datos = nl2br(htmlspecialchars($m['details'] ?? '', ENT_QUOTES, 'UTF-8'));
        $feePct = isset($m['feePercent']) ? (float) $m['feePercent'] : 0.0;
        $notaFee = '';
        if ($feePct > 0 && $baseTotal !== null) {
            $montoFee = '$' . number_format(round($baseTotal * (1 + $feePct / 100), 2), 2);
            $notaFee = "<p style=\"margin:6px 0 0;color:#8a6d1a;font-size:13px;font-weight:bold;\">+$feePct% comisión — total con este método: $montoFee</p>";
        }
        $html .= <<<HTML
      <div style="background:#f7f7f9;border-radius:10px;padding:14px 16px;margin-bottom:10px;">
        <p style="margin:0;color:#3a3a3a;font-size:15px;font-weight:bold;">$nombre</p>
        <p style="margin:4px 0 0;color:#666666;font-size:14px;line-height:1.6;">$datos</p>
        $notaFee
      </div>
HTML;
    }
    return $html;
}
