import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  FaCheckCircle,
  FaSpinner,
  FaTruck,
  FaStore,
  FaWhatsapp,
  FaPhoneAlt,
  FaEnvelope,
} from 'react-icons/fa'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { api } from '../utils/api'
import { toWhatsappNumber } from '../utils/whatsapp'
import Seo from '../components/Seo'
import './OrderConfirmation.css'

const MAX_INTENTOS = 8

// Página post-pago: muestra el número de pedido, el resumen completo y
// qué sigue. Consulta el pedido con el session id de Stripe como token
// (solo el navegador que pagó lo tiene). Si el webhook aún no confirma
// el pago, reintenta unos segundos antes de mostrar el estado final.
function OrderConfirmation() {
  const { t } = useLanguage()
  const { store } = useStoreConfig()
  const [searchParams] = useSearchParams()
  const pedidoId = searchParams.get('pedido')
  const session = searchParams.get('session')

  const [order, setOrder] = useState(null)
  const [failed, setFailed] = useState(false)
  const intentos = useRef(0)

  useEffect(() => {
    if (!pedidoId || !session) {
      setFailed(true)
      return
    }
    let cancelado = false

    async function cargar() {
      try {
        const data = await api(
          `pedido-publico.php?id=${encodeURIComponent(pedidoId)}&session=${encodeURIComponent(session)}`
        )
        if (cancelado) return
        setOrder(data)
        // El webhook puede tardar unos segundos: reintenta mientras siga pendiente
        if (data.paymentStatus === 'pendiente' && intentos.current < MAX_INTENTOS) {
          intentos.current += 1
          setTimeout(cargar, 2500)
        }
      } catch {
        if (!cancelado) setFailed(true)
      }
    }
    cargar()
    return () => { cancelado = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const whatsappPhone = toWhatsappNumber(store.phone)

  if (failed) {
    return (
      <main className="order-confirmation container">
        <Seo title={t('confirmation.title')} description={t('confirmation.subtitle')} path="/pedido-confirmado" noindex />
        <div className="confirmation-card">
          <p className="confirmation-error">{t('confirmation.notFound')}</p>
          <Link to="/" className="btn-back-store">{t('confirmation.backToStore')}</Link>
        </div>
      </main>
    )
  }

  if (!order || order.paymentStatus === 'pendiente') {
    return (
      <main className="order-confirmation container">
        <Seo title={t('confirmation.processingTitle')} description={t('confirmation.processingText')} path="/pedido-confirmado" noindex />
        <div className="confirmation-card processing">
          <FaSpinner className="spinner" />
          <h1>{t('confirmation.processingTitle')}</h1>
          <p>{t('confirmation.processingText')}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="order-confirmation container">
      <Seo title={t('confirmation.title')} description={t('confirmation.subtitle')} path="/pedido-confirmado" noindex />

      <div className="confirmation-card">
        <FaCheckCircle className="confirmation-check" />
        <h1>{t('confirmation.title')}</h1>
        <p className="confirmation-subtitle">{t('confirmation.subtitle')}</p>

        <div className="confirmation-meta">
          <span className="order-number">{t('confirmation.orderNumber')}{order.id}</span>
          <span className="order-date">{t('confirmation.date')}: {order.date}</span>
        </div>

        <div className="confirmation-summary">
          <h2>{t('confirmation.summaryTitle')}</h2>
          {order.items.map((item, i) => (
            <div className="confirmation-item" key={i}>
              <div className="confirmation-item-main">
                <span>{item.name} × {item.qty}</span>
                <span>{formatUSD(item.price * item.qty)}</span>
              </div>
              {(item.extras.length > 0 || item.options.length > 0 || item.dedication) && (
                <ul className="confirmation-item-details">
                  {item.extras.map((ex, j) => (
                    <li key={`e${j}`}>+ {ex.name} × {ex.qty} ({formatUSD(ex.price * ex.qty)})</li>
                  ))}
                  {item.options.map((op, j) => (
                    <li key={`o${j}`}>{op}</li>
                  ))}
                  {item.dedication && <li>“{item.dedication}”</li>}
                </ul>
              )}
            </div>
          ))}

          <div className="confirmation-totals">
            <div className="row"><span>{t('checkout.payment.subtotal')}</span><span>{formatUSD(order.subtotal)}</span></div>
            <div className="row"><span>{t('checkout.payment.shipping')}</span><span>{formatUSD(order.shipping)}</span></div>
            {order.tax > 0 && (
              <div className="row"><span>{t('checkout.payment.tax')}</span><span>{formatUSD(order.tax)}</span></div>
            )}
            <div className="row total"><span>{t('checkout.payment.total')}</span><span>{formatUSD(order.total)}</span></div>
          </div>
        </div>

        <div className="confirmation-delivery">
          <h2>{t('confirmation.deliveryTitle')}</h2>
          {order.deliveryType === 'delivery' ? (
            <p><FaTruck className="inline-icon" /> {t('confirmation.deliveryTo')}: {order.address}</p>
          ) : (
            <p><FaStore className="inline-icon" /> {t('confirmation.pickupNote')} — {store.address}</p>
          )}
        </div>

        <div className="confirmation-next">
          <h2>{t('confirmation.whatsNextTitle')}</h2>
          <ol>
            {t('confirmation.whatsNextSteps').map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>
          <p className="confirmation-save-note">{t('confirmation.saveNumber')}</p>
        </div>

        <div className="confirmation-contact">
          <h2>{t('confirmation.questionsTitle')}</h2>
          <p>{t('confirmation.questionsText')}</p>
          <div className="confirmation-contact-links">
            {whatsappPhone && (
              <a href={`https://wa.me/${whatsappPhone}`} target="_blank" rel="noopener noreferrer">
                <FaWhatsapp /> WhatsApp
              </a>
            )}
            <a href={`tel:${store.phone}`}><FaPhoneAlt /> {store.phone}</a>
            <a href={`mailto:${store.email}`}><FaEnvelope /> {store.email}</a>
          </div>
        </div>

        <div className="confirmation-actions">
          <Link to={`/seguimiento?pedido=${order.id}`} className="btn-track">{t('confirmation.trackOrder')}</Link>
          <Link to="/" className="btn-back-store">{t('confirmation.backToStore')}</Link>
        </div>
      </div>
    </main>
  )
}

export default OrderConfirmation
