import { Link } from 'react-router-dom'
import {
  FaFacebookF,
  FaMapMarkerAlt,
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
  FaPhoneAlt,
  FaEnvelope,
} from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { toWhatsappNumber } from '../utils/whatsapp'
import './Footer.css'

function Footer() {
  const { t } = useLanguage()
  const { store } = useStoreConfig()

  return (
    <footer className="footer">
      <div className="footer-bottom container">
        <div className="footer-col">
          <div className="social-icons">
            {store.facebook && (
              <a href={store.facebook} target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook"><FaFacebookF /></a>
            )}
            {store.instagram && (
              <a href={store.instagram} target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram"><FaInstagram /></a>
            )}
            <a href={`https://wa.me/${toWhatsappNumber(store.phone)}`} target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp"><FaWhatsapp /></a>
            {store.tiktok && (
              <a href={store.tiktok} target="_blank" rel="noopener noreferrer" title="TikTok" aria-label="TikTok"><FaTiktok /></a>
            )}
          </div>
        </div>

        <div className="footer-col">
          <h4>{t('footer.menuTitle')}</h4>
          <ul>
            <li><Link to="/contactos">{t('footer.linkContact')}</Link></li>
            <li><Link to="/seguimiento">{t('footer.linkTracking')}</Link></li>
            <li><Link to="/politicas/pagos">{t('footer.linkPayments')}</Link></li>
            <li><Link to="/sobre-nosotros">{t('footer.linkAbout')}</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t('footer.infoTitle')}</h4>
          <ul>
            <li><Link to="/contactos">{t('footer.infoLocate')}</Link></li>
            <li><FaMapMarkerAlt className="inline-icon" /> {t('footer.infoPickup')}</li>
            <li><FaPhoneAlt className="inline-icon" /> {store.phone}</li>
            <li><FaEnvelope className="inline-icon" /> {store.email}</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t('footer.policiesTitle')}</h4>
          <ul>
            <li><Link to="/politicas/terminos">{t('footer.linkTerms')}</Link></li>
            <li><Link to="/politicas/entrega">{t('footer.linkDelivery')}</Link></li>
            <li><Link to="/politicas/reembolsos">{t('footer.linkRefunds')}</Link></li>
            <li><Link to="/politicas/privacidad">{t('footer.linkPrivacy')}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export default Footer
