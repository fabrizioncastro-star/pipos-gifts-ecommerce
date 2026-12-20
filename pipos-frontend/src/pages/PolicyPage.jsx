import { Link, useParams, Navigate } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import Seo from '../components/Seo'
import './PolicyPage.css'

// Páginas de políticas (términos, entrega, reembolsos, privacidad,
// formas de pago). Una sola vista: el contenido vive en translations.js.
const SLUGS = {
  terminos: 'terms',
  entrega: 'delivery',
  reembolsos: 'refunds',
  privacidad: 'privacy',
  pagos: 'payments',
}

function PolicyPage() {
  const { slug } = useParams()
  const { t } = useLanguage()

  const key = SLUGS[slug]
  if (!key) return <Navigate to="/" replace />

  const title = t(`policies.${key}.title`)
  const sections = t(`policies.${key}.sections`)

  return (
    <main className="policy-page container">
      <Seo title={title} description={sections[0]?.p[0] || title} path={`/politicas/${slug}`} />

      <h1>{title}</h1>

      {sections.map((sec) => (
        <section className="policy-section" key={sec.h}>
          <h2>{sec.h}</h2>
          {sec.p.map((parrafo, i) => (
            <p key={i}>{parrafo}</p>
          ))}
        </section>
      ))}

      <p className="policy-contact-cta">{t('policies.contactCta')}</p>

      <Link to="/" className="policy-back">
        <FaArrowLeft /> {t('policies.backHome')}
      </Link>
    </main>
  )
}

export default PolicyPage
