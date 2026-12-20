import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../context/LanguageContext'

// Dominio real cuando esté en producción (ajustar al subir a Hostinger).
const SITE_URL = 'https://example.com'
const SITE_NAME = "Pipo's Flowers & Gifts"

// Esquema bilingüe: inglés = URL sin parámetro (idioma por defecto /
// x-default, mercado EE.UU.), español = la misma URL con ?lang=es.
// Cada página declara su propia URL canónica según el idioma en el que
// se está mostrando, y enlaza a su par en el otro idioma con hreflang —
// así Google puede indexar y posicionar ambas versiones por separado.
function Seo({ title, description, path = '', image = '/images/logo.png', jsonLd, noindex = false }) {
  const { lang } = useLanguage()
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  const base = `${SITE_URL}${path}`
  const urlEn = base
  const urlEs = `${base}?lang=es`
  const canonical = lang === 'es' ? urlEs : urlEn

  return (
    <Helmet>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={canonical} />

      {/* hreflang: cada variante apunta a SU PROPIA URL (nunca a la misma
          URL para ambos idiomas) — es lo que hace que el hreflang sirva. */}
      <link rel="alternate" hrefLang="en" href={urlEn} />
      <link rel="alternate" hrefLang="es" href={urlEs} />
      <link rel="alternate" hrefLang="x-default" href={urlEn} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={`${SITE_URL}${image}`} />
      <meta property="og:locale" content={lang === 'es' ? 'es_US' : 'en_US'} />
      <meta property="og:locale:alternate" content={lang === 'es' ? 'en_US' : 'es_US'} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE_URL}${image}`} />

      {jsonLd && (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((item, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(item)}</script>
      ))}
    </Helmet>
  )
}

export { SITE_URL, SITE_NAME }
export default Seo
