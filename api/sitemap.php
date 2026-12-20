<?php
// Sitemap dinámico: se genera en cada visita a partir de la base de
// datos, así que siempre incluye los productos activos reales (la
// versión estática anterior solo tenía 3 páginas fijas). Servido en la
// URL raíz /sitemap.xml mediante una regla de reescritura en .htaccess
// (el protocolo de sitemaps exige que la URL del archivo esté en la
// raíz para poder listar páginas de todo el sitio).
//
// Cada URL incluye <xhtml:link hreflang> apuntando a su par en el otro
// idioma (?lang=es), igual que las etiquetas <link rel="alternate"> de
// cada página — ver src/components/Seo.jsx.
require_once __DIR__ . '/lib/db.php';

header('Content-Type: application/xml; charset=utf-8');

function url_entry(string $loc, string $changefreq, string $priority, ?string $lastmod = null): string
{
    $locEsc = htmlspecialchars($loc, ENT_QUOTES | ENT_XML1, 'UTF-8');
    $enHref = htmlspecialchars($loc, ENT_QUOTES | ENT_XML1, 'UTF-8');
    $sep = str_contains($loc, '?') ? '&' : '?';
    $esHref = htmlspecialchars($loc . $sep . 'lang=es', ENT_QUOTES | ENT_XML1, 'UTF-8');
    $lastmodTag = $lastmod ? "    <lastmod>$lastmod</lastmod>\n" : '';

    return <<<XML
  <url>
    <loc>$locEsc</loc>
$lastmodTag    <changefreq>$changefreq</changefreq>
    <priority>$priority</priority>
    <xhtml:link rel="alternate" hreflang="en" href="$enHref" />
    <xhtml:link rel="alternate" hreflang="es" href="$esHref" />
    <xhtml:link rel="alternate" hreflang="x-default" href="$enHref" />
  </url>

XML;
}

$hoy = date('Y-m-d');

$paginas = [
    ['/', 'daily', '1.0', $hoy],
    ['/contactos', 'monthly', '0.7', null],
    ['/sobre-nosotros', 'monthly', '0.6', null],
    ['/seguimiento', 'monthly', '0.3', null],
    ['/politicas/terminos', 'yearly', '0.2', null],
    ['/politicas/entrega', 'yearly', '0.2', null],
    ['/politicas/reembolsos', 'yearly', '0.2', null],
    ['/politicas/privacidad', 'yearly', '0.2', null],
    ['/politicas/pagos', 'yearly', '0.2', null],
];

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ';
echo 'xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";

foreach ($paginas as [$path, $freq, $prio, $lastmod]) {
    echo url_entry(SITE_URL . $path, $freq, $prio, $lastmod);
}

try {
    $productos = db()->query(
        'SELECT id, actualizado_en FROM productos WHERE activo = 1 ORDER BY id'
    )->fetchAll();
    foreach ($productos as $p) {
        $lastmod = substr((string) $p['actualizado_en'], 0, 10);
        echo url_entry(SITE_URL . '/producto/' . (int) $p['id'], 'weekly', '0.8', $lastmod);
    }
} catch (Throwable $e) {
    // Si la base de datos no responde, el sitemap igual sale con las
    // páginas fijas de arriba en vez de romperse por completo.
}

echo '</urlset>' . "\n";
