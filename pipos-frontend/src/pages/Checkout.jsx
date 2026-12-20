import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaUser, FaHome, FaCreditCard, FaTrashAlt, FaWhatsapp } from 'react-icons/fa'
import { useCart, lineTotal } from '../context/CartContext'
import { useOrders } from '../context/OrdersContext'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { toWhatsappNumber } from '../utils/whatsapp'
import Seo from '../components/Seo'
import CustomerInfoStep from '../components/checkout/CustomerInfoStep'
import DeliveryStep from '../components/checkout/DeliveryStep'
import PaymentStep from '../components/checkout/PaymentStep'
import './Checkout.css'

function Checkout() {
  const { items, removeFromCart, updateQty, total, clearCart } = useCart()
  const { addOrder } = useOrders()
  const { t } = useLanguage()
  const { store } = useStoreConfig()
  const navigate = useNavigate()

  const [step, setStep] = useState('cart') // 'cart' | 'customer' | 'delivery' | 'payment'
  const [customer, setCustomer] = useState(null)
  const [delivery, setDelivery] = useState(null)

  const grandTotal = total + (delivery?.cost || 0)

  const [paying, setPaying] = useState(false)

  // Mensaje de WhatsApp con todos los productos del carrito, para
  // consultar antes de completar la compra.
  const cartWhatsappMsg = [
    t('checkout.whatsappInquiryIntro'),
    ...items.map((item) => `- ${item.name} x${item.qty} (${formatUSD(lineTotal(item))})`),
    `${t('checkout.total')}: ${formatUSD(total)}`,
  ].join('\n')
  const cartWhatsappUrl = `https://wa.me/${toWhatsappNumber(store.phone)}?text=${encodeURIComponent(cartWhatsappMsg)}`

  async function handlePay(method) {
    // El pedido se registra en el servidor, que RECALCULA todos los
    // precios (producto, extras, envío y tax) desde la base de datos.
    // Ya no lleva comisión (el cliente no elige un método específico
    // aquí): queda reservado "por verificar" y en la pantalla siguiente
    // ve los datos de TODOS los métodos activos para pagar con el que
    // prefiera.
    setPaying(true)
    const pedido = await addOrder({
      paymentMethod: method,
      customer: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
      },
      delivery: {
        type: delivery.type,
        address: delivery.address,
        miles: delivery.miles,
      },
      items: items.map((item) => ({
        productId: item.id,
        qty: item.qty,
        extras: (item.selectedExtras || []).map((e) => ({ id: e.id, qty: e.qty })),
        options: item.selectedOptions || [],
        dedication: item.dedication || '',
      })),
    })

    if (!pedido) {
      setPaying(false)
      return // el contexto ya mostró el error
    }

    clearCart()
    navigate('/pago-instrucciones', {
      replace: true,
      state: {
        orderId: pedido.id,
        total: pedido.total,
        firstName: customer.firstName,
      },
    })
  }

  return (
    <main className="checkout">
      <Seo title="Checkout" description={t('common.checkoutSeoDescription')} path="/checkout" noindex />

      <div className="stepper container">
        <div className={`step ${step !== '' ? 'active' : ''}`}>
          <span className="step-icon"><FaUser /></span>
        </div>
        <div className="step-line" />
        <div className={`step ${step === 'delivery' || step === 'payment' ? 'active' : ''}`}>
          <span className="step-icon"><FaHome /></span>
        </div>
        <div className="step-line" />
        <div className={`step ${step === 'payment' ? 'active' : ''}`}>
          <span className="step-icon"><FaCreditCard /></span>
        </div>
      </div>

      {step === 'cart' && (
        <div className="checkout-content container">
          <div className="checkout-items">
            {items.length === 0 && <p className="empty">{t('checkout.empty')}</p>}
            {items.map((item) => (
              <div className="checkout-item" key={item.cartItemId}>
                <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                <div className="item-info">
                  <p className="item-name">{item.name}</p>
                  <div className="qty-control">
                    <button onClick={() => updateQty(item.cartItemId, item.qty - 1)} aria-label="-">−</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item.cartItemId, item.qty + 1)} aria-label="+">+</button>
                  </div>
                  {(item.selectedExtras?.length > 0 || item.selectedOptions?.length > 0 || item.dedication) && (
                    <ul className="item-extras">
                      {item.selectedExtras?.map((extra) => (
                        <li key={`e${extra.id}`}>
                          + {extra.name} x{extra.qty} ({formatUSD(extra.price * extra.qty)})
                        </li>
                      ))}
                      {item.selectedOptions?.map((op) => (
                        <li key={`o${op.name}`}>{op.name}: {op.choice}</li>
                      ))}
                      {item.dedication && <li>“{item.dedication}”</li>}
                    </ul>
                  )}
                  <p className="item-price">{formatUSD(lineTotal(item))}</p>
                </div>
                <button className="trash-btn" onClick={() => removeFromCart(item.cartItemId)} aria-label={t('common.delete')}>
                  <FaTrashAlt />
                </button>
              </div>
            ))}
          </div>

          <div className="checkout-sidebar">
            <h3>{t('checkout.summary')}</h3>
            <div className="resumen-row">
              <span>{t('checkout.total')}</span>
              <span>{formatUSD(total)}</span>
            </div>

            <button
              className="continue-btn"
              disabled={items.length === 0}
              onClick={() => setStep('customer')}
            >
              {t('checkout.continue')}
            </button>

            {items.length > 0 && (
              <a
                className="whatsapp-inquiry-cart"
                href={cartWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp /> {t('checkout.whatsappInquiry')}
              </a>
            )}
          </div>
        </div>
      )}

      {step === 'customer' && (
        <div className="container">
          <CustomerInfoStep
            initialData={customer}
            onBack={() => setStep('cart')}
            onContinue={(info) => {
              setCustomer(info)
              setStep('delivery')
            }}
          />
        </div>
      )}

      {step === 'delivery' && (
        <div className="container">
          <DeliveryStep
            onBack={() => setStep('customer')}
            onContinue={(info) => {
              setDelivery(info)
              setStep('payment')
            }}
          />
        </div>
      )}

      {step === 'payment' && (
        <div className="container">
          <PaymentStep
            customer={customer}
            subtotal={total}
            shippingCost={delivery?.cost || 0}
            paying={paying}
            onBack={() => setStep('delivery')}
            onPay={handlePay}
          />
        </div>
      )}
    </main>
  )
}

export default Checkout
