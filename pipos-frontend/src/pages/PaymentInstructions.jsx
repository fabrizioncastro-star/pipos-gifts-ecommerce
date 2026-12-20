import { Link, Navigate, useLocation } from 'react-router-dom'
import {
  FaClock,
  FaWhatsapp,
  FaMoneyCheckAlt,
  FaEnvelopeOpenText,
} from 'react-icons/fa'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { toWhatsappNumber } from '../utils/whatsapp'
import Seo from '../components/Seo'
import './PaymentInstructions.css'

// Pantalla post-pedido para pago manual (Zelle/transferencia): el
// cliente NO eligió un método específico en el checkout, así que aquí
// se muestran TODOS los métodos activos (nombre, datos y comisión) para
// que pague con el que prefiera. El monto base viene del pedido recién
// creado (router state); el monto final por método se calcula aquí con
// el % de cada uno.
function PaymentInstructions() {
  const { t } = useLanguage()
  const { store, payments } = useStoreConfig()
  const { state } = useLocation()

  if (!state?.orderId) {
    return <Navigate to="/" replace />
  }

  const { orderId, total, firstName } = state
  const whatsappPhone = toWhatsappNumber(store.phone)
  const whatsappMsg = t('manualPayment.whatsappMsg')
    .replace('{id}', orderId)
    .replace('{total}', formatUSD(total))
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(whatsappMsg)}`

  const methods = payments.manualEnabled ? payments.methods : []

  return (
    <main className="payment-instructions container">
      <Seo title={t('manualPayment.title')} description={t('manualPayment.subtitle')} path="/pago-instrucciones" noindex />

      <div className="instructions-card">
        <FaClock className="instructions-icon" />
        <h1>{t('manualPayment.title')}</h1>
        <p className="instructions-subtitle">
          {firstName ? `${firstName}, ` : ''}{t('manualPayment.subtitle')}
        </p>

        <div className="instructions-meta">
          <span className="order-number">{t('confirmation.orderNumber')}{orderId}</span>
        </div>

        <div className="instructions-amount">
          <p>{t('manualPayment.amountTitle')}</p>
          <strong>{formatUSD(total)}</strong>
        </div>

        <div className="instructions-methods">
          <h2>{t('manualPayment.methodsTitle')}</h2>
          {methods.length > 0 ? (
            methods.map((m) => {
              const feePct = m.feePercent || 0
              const totalConFee = Math.round(total * (1 + feePct / 100) * 100) / 100
              return (
                <div className="instructions-method" key={m.name}>
                  <FaMoneyCheckAlt className="method-icon" />
                  <div>
                    <p className="method-name">{m.name}</p>
                    {m.details && <p className="method-details">{m.details}</p>}
                    {feePct > 0 && (
                      <p className="method-fee-note">
                        {t('manualPayment.methodFeeNote')
                          .replace('{pct}', feePct)
                          .replace('{total}', formatUSD(totalConFee))}
                      </p>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <p className="method-details">{t('manualPayment.noMethods')}</p>
          )}
        </div>

        <div className="instructions-steps">
          <h2>{t('manualPayment.stepsTitle')}</h2>
          <ol>
            {t('manualPayment.steps').map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>
        </div>

        {whatsappPhone && (
          <a className="instructions-whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <FaWhatsapp /> {t('manualPayment.whatsappBtn')}
          </a>
        )}

        <p className="instructions-email-note">
          <FaEnvelopeOpenText className="inline-icon" /> {t('manualPayment.emailSpamNote')}
        </p>

        <p className="instructions-track-note">{t('manualPayment.trackNote')}</p>

        <div className="instructions-actions">
          <Link to={`/seguimiento?pedido=${orderId}`} className="btn-track">{t('confirmation.trackOrder')}</Link>
          <Link to="/" className="btn-back-store">{t('confirmation.backToStore')}</Link>
        </div>
      </div>
    </main>
  )
}

export default PaymentInstructions
