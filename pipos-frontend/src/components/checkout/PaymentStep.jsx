import { FaLeaf, FaMoneyCheckAlt } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { useLanguage, formatUSD } from '../../context/LanguageContext'
import { useShippingConfig } from '../../context/ShippingConfigContext'
import { useStoreConfig } from '../../context/StoreConfigContext'
import './PaymentStep.css'

// Último paso del checkout. El cliente NO elige un método de pago aquí
// — al confirmar el pedido, la pantalla siguiente le muestra los datos
// de TODOS los métodos manuales activos (Zelle, PayPal, Western Union…)
// para que pague con el que prefiera. El total que se ve aquí es el
// monto base (sin comisión); cada método con comisión propia muestra su
// monto final ya sumado en la siguiente pantalla.
function PaymentStep({ customer, subtotal, shippingCost, paying, onBack, onPay }) {
  const { t } = useLanguage()
  const { calculateTax } = useShippingConfig()
  const { payments } = useStoreConfig()

  const manualMethods = payments.manualEnabled ? payments.methods : []

  const tax = calculateTax(subtotal, shippingCost)
  const total = subtotal + shippingCost + tax

  return (
    <div className="payment-step">
      <h2>{t('checkout.payment.title')}</h2>

      <div className="order-summary">
        {customer && (
          <div className="summary-row customer-row-summary">
            <span>{t('checkout.payment.orderFor')}</span>
            <span>{customer.firstName} {customer.lastName}</span>
          </div>
        )}
        <div className="summary-row">
          <span>{t('checkout.payment.subtotal')}</span>
          <span>{formatUSD(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>{t('checkout.payment.shipping')}</span>
          <span>{formatUSD(shippingCost)}</span>
        </div>
        {tax > 0 && (
          <div className="summary-row">
            <span>{t('checkout.payment.tax')}</span>
            <span>{formatUSD(tax)}</span>
          </div>
        )}
        <div className="summary-row total">
          <span>{t('checkout.payment.total')}</span>
          <span>{formatUSD(total)}</span>
        </div>
      </div>

      <p className="payment-method-title">{t('checkout.payment.methodTitle')}</p>
      <div className="payment-methods">
        {manualMethods.map((m) => (
          <div className="payment-method" key={m.name}>
            <FaMoneyCheckAlt className="payment-method-icon" />
            <div className="payment-method-body">
              <span className="payment-method-name">
                {m.name}
                {m.feePercent > 0 && (
                  <span className="fee-badge">
                    {t('checkout.payment.feeBadge').replace('{pct}', m.feePercent)}
                  </span>
                )}
              </span>
              {m.details && <p className="payment-method-details">{m.details}</p>}
            </div>
          </div>
        ))}
        {manualMethods.length === 0 && (
          <p className="no-methods-note">{t('manualPayment.noMethods')}</p>
        )}
      </div>

      <Link to="/politicas/reembolsos" className="payment-guarantee">
        <FaLeaf /> <span>{t('checkout.payment.guarantee')}</span>
      </Link>

      <div className="payment-actions">
        <button className="btn-secondary" onClick={onBack} disabled={paying}>{t('checkout.payment.back')}</button>
        <button
          className="btn-pay"
          onClick={() => onPay('manual')}
          disabled={paying || manualMethods.length === 0}
        >
          {paying ? '…' : <>{t('checkout.payment.placeOrder')} — {formatUSD(total)}</>}
        </button>
      </div>
    </div>
  )
}

export default PaymentStep
