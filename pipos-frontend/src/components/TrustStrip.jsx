import { FaTruck, FaStore, FaLock, FaLeaf } from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import './TrustStrip.css'

// Franja de confianza: entrega, recojo, pago seguro y garantía.
function TrustStrip() {
  const { t } = useLanguage()

  const items = [
    { icon: <FaTruck />, text: t('trust.localDelivery') },
    { icon: <FaStore />, text: t('trust.pickup') },
    { icon: <FaLock />, text: t('trust.securePayment') },
    { icon: <FaLeaf />, text: t('trust.freshness') },
  ]

  return (
    <section className="trust-strip container" aria-label="Trust">
      {items.map((item) => (
        <div className="trust-item" key={item.text}>
          <span className="trust-icon">{item.icon}</span>
          <span className="trust-text">{item.text}</span>
        </div>
      ))}
    </section>
  )
}

export default TrustStrip
