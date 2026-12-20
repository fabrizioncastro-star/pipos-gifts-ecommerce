import { FaWhatsapp } from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { toWhatsappNumber } from '../utils/whatsapp'
import './WhatsAppButton.css'

// Botón flotante de WhatsApp, visible en toda la tienda pública.
function WhatsAppButton() {
  const { t } = useLanguage()
  const { store } = useStoreConfig()

  const phone = toWhatsappNumber(store.phone)
  if (!phone) return null

  return (
    <a
      className="whatsapp-fab"
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('whatsapp.label')}
      title={t('whatsapp.label')}
    >
      <FaWhatsapp />
    </a>
  )
}

export default WhatsAppButton
