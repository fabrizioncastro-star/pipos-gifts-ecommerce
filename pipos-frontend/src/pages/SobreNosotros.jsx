import Reveal from '../components/Reveal'
import Seo from '../components/Seo'
import { useLanguage } from '../context/LanguageContext'
import './SobreNosotros.css'

function SobreNosotros() {
  const { t } = useLanguage()

  return (
    <main className="sobre-nosotros">
      <Seo title={t('about.title')} description={t('about.subtitle')} path="/sobre-nosotros" />

      <section className="about-header container">
        <h1>{t('about.title')}</h1>
        <p>{t('about.subtitle')}</p>
      </section>

      <Reveal as="section" className="historia container">
        <div className="historia-text">
          <h2>{t('about.historyTitle')}</h2>
          <p>{t('about.historyP1')}</p>
          <p>{t('about.historyP2')}</p>
        </div>
        <img src="/images/store/tienda-1.jpg" alt="Pipo's Flowers & Gifts" loading="lazy" decoding="async" width="400" height="280" />
      </Reveal>

      <Reveal as="section" className="momentos container">
        <img src="/images/store/tienda-2.jpg" alt="Pipo's Flowers & Gifts" loading="lazy" decoding="async" width="400" height="280" />
        <div className="momentos-text">
          <h2>{t('about.momentsTitle')}</h2>
          <p>{t('about.momentsP1')}</p>
          <p>{t('about.momentsP2')}</p>
        </div>
      </Reveal>
    </main>
  )
}

export default SobreNosotros
