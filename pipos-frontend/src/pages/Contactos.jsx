import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock } from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import Seo from '../components/Seo'
import { useStoreConfig } from '../context/StoreConfigContext'
import './Contactos.css'

function Contactos() {
  const { t } = useLanguage()
  const { store } = useStoreConfig()

  return (
    <main className="contactos">
      <Seo title={t('nav.contact')} description={t('contact.intro')} path="/contactos" />

      <section className="contact-info container">
        <div className="contact-text">
          <h1>{t('contact.title')}</h1>
          <p>{t('contact.intro')}</p>
          <p>
            <strong>Pipo's Gifts</strong>, {t('contact.intro2here')}
          </p>

          <ul className="contact-details">
            <li><FaMapMarkerAlt className="inline-icon" /> {store.address}</li>
            <li><FaPhoneAlt className="inline-icon" /> {store.phone}</li>
            <li><FaEnvelope className="inline-icon" /> {store.email}</li>
            <li><FaClock className="inline-icon" /> {t('contact.hours')}</li>
          </ul>
        </div>
        <img src="/images/store/fachada.jpg" alt="Pipo's Flowers & Gifts store" className="store-photo" loading="lazy" decoding="async" width="500" height="320" />
      </section>

      <section className="map-section">
        <h2 className="centered">{t('contact.locatedIn')}</h2>
        <div className="map-placeholder">
          <iframe
            title={t('common.mapTitle')}
            src={`https://www.google.com/maps?q=${encodeURIComponent(store.mapQuery)}&output=embed`}
            width="100%"
            height="400"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

    </main>
  )
}

export default Contactos
