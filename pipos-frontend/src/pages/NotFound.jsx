import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import Seo from '../components/Seo'
import './NotFound.css'

function NotFound() {
  const { t } = useLanguage()

  return (
    <main className="not-found container">
      <Seo title={t('notFoundPage.seoTitle')} description={t('notFoundPage.text')} noindex />
      <h1>{t('notFoundPage.heading')}</h1>
      <p>{t('notFoundPage.text')}</p>
      <Link to="/" className="not-found-cta">{t('notFoundPage.cta')}</Link>
    </main>
  )
}

export default NotFound
