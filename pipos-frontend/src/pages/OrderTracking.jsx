import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  FaSearch,
  FaCheckCircle,
  FaRegCircle,
  FaTruck,
  FaStore,
  FaWhatsapp,
  FaPhoneAlt,
} from 'react-icons/fa'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { api } from '../utils/api'
import { toWhatsappNumber } from '../utils/whatsapp'
import Seo from '../components/Seo'
import './OrderTracking.css'

// Seguimiento de pedido para el cliente, sin cuenta: número de pedido +
// correo usado en la compra. Solo muestra pedidos pagados.
function OrderTracking() {
  const { t } = useLanguage()
  const { store } = useStoreConfig()
  const [searchParams] = useSearchParams()

  const [orderId, setOrderId] = useState(searchParams.get('pedido') || '')
  const [email, setEmail] = useState('')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const whatsappPhone = toWhatsappNumber(store.phone)

  async function handleSearch(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setOrder(null)
    try {
      const data = await api(
        `pedido-publico.php?id=${encodeURIComponent(orderId.trim())}&email=${encodeURIComponent(email.trim())}`
      )
      setOrder(data)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  // Progreso del pedido para el cliente: pagado → preparación → camino → entregado
  const pasos = [
    { key: 'paid', label: t('tracking.stepPaid') },
    { key: 'preparing', label: t('tracking.stepPreparing') },
    { key: 'shipped', label: t('tracking.stepShipped') },
    { key: 'delivered', label: t('tracking.stepDelivered') },
  ]
  const cancelado = order?.orderStatus === 'cancelado'
  const porVerificar = order?.paymentStatus === 'por_verificar'
  const pasoActual = !order || porVerificar
    ? 0
    : order.orderStatus === 'entregado'
      ? 4
      : order.orderStatus === 'enviado'
        ? 3
        : 2 // pagado y en preparación

  return (
    <main className="order-tracking container">
      <Seo title={t('tracking.title')} description={t('tracking.intro')} path="/seguimiento" />

      <h1>{t('tracking.title')}</h1>
      <p className="tracking-intro">{t('tracking.intro')}</p>

      <form className="tracking-form" onSubmit={handleSearch}>
        <div className="tracking-field">
          <label htmlFor="tracking-order">{t('tracking.orderNumber')}</label>
          <input
            id="tracking-order"
            type="number"
            min="1"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
          />
        </div>
        <div className="tracking-field">
          <label htmlFor="tracking-email">{t('tracking.email')}</label>
          <input
            id="tracking-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="tracking-search-btn" disabled={loading}>
          <FaSearch /> {loading ? t('tracking.searching') : t('tracking.search')}
        </button>
      </form>

      {error && <p className="tracking-error">{error}</p>}

      {order && (
        <div className="tracking-result">
          <div className="tracking-result-header">
            <span className="order-number">{t('confirmation.orderNumber')}{order.id}</span>
            <span className="order-date">{t('tracking.orderedOn')} {order.date}</span>
          </div>

          <h2>{t('tracking.statusTitle')}</h2>
          {cancelado ? (
            <p className="tracking-cancelled">{t('tracking.cancelled')}</p>
          ) : porVerificar ? (
            <p className="tracking-verifying">{t('tracking.verifying')}</p>
          ) : (
            <div className="tracking-timeline">
              {pasos.map((paso, i) => {
                const done = i < pasoActual
                const current = i === pasoActual - 1
                return (
                  <div className={`timeline-step ${done ? 'done' : ''} ${current ? 'current' : ''}`} key={paso.key}>
                    <span className="timeline-dot">
                      {done ? <FaCheckCircle /> : <FaRegCircle />}
                    </span>
                    <span className="timeline-label">{paso.label}</span>
                    {i < pasos.length - 1 && <span className="timeline-line" />}
                  </div>
                )
              })}
            </div>
          )}

          <div className="tracking-delivery">
            {order.deliveryType === 'delivery' ? (
              <p><FaTruck className="inline-icon" /> {t('confirmation.deliveryTo')}: {order.address}</p>
            ) : (
              <p><FaStore className="inline-icon" /> {t('confirmation.pickupNote')} — {store.address}</p>
            )}
          </div>

          <h2>{t('tracking.itemsTitle')}</h2>
          <div className="tracking-items">
            {order.items.map((item, i) => (
              <div className="tracking-item" key={i}>
                <span>{item.name} × {item.qty}</span>
                <span>{formatUSD(item.price * item.qty)}</span>
              </div>
            ))}
            <div className="tracking-item total">
              <span>{t('checkout.payment.total')}</span>
              <span>{formatUSD(order.total)}</span>
            </div>
          </div>

          <div className="tracking-help">
            <p>{t('tracking.helpText')}</p>
            <div className="tracking-help-links">
              {whatsappPhone && (
                <a href={`https://wa.me/${whatsappPhone}`} target="_blank" rel="noopener noreferrer">
                  <FaWhatsapp /> WhatsApp
                </a>
              )}
              <a href={`tel:${store.phone}`}><FaPhoneAlt /> {store.phone}</a>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default OrderTracking
