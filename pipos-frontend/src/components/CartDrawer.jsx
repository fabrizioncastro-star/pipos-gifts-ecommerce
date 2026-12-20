import { useNavigate } from 'react-router-dom'
import { FaTrashAlt, FaTimes } from 'react-icons/fa'
import { useCart, lineTotal } from '../context/CartContext'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import './CartDrawer.css'

function CartDrawer({ isOpen, onClose }) {
  const { items, removeFromCart, updateQty, total } = useCart()
  const { t } = useLanguage()
  const navigate = useNavigate()

  if (!isOpen) return null

  function handleCheckout() {
    onClose()
    navigate('/checkout')
  }

  return (
    <div className="cart-drawer-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <h2>{t('cart.title')}</h2>
          <button className="close-btn" onClick={onClose} aria-label={t('common.close')}><FaTimes /></button>
        </div>

        <div className="cart-drawer-items">
          {items.length === 0 && <p className="empty">{t('cart.empty')}</p>}
          {items.map((item) => (
            <div className="cart-drawer-item" key={item.cartItemId}>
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
              <button className="trash-btn" onClick={() => removeFromCart(item.cartItemId)} title={t('common.delete')} aria-label={t('common.delete')}>
                <FaTrashAlt />
              </button>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="total-row">
              <span>{t('cart.total')}</span>
              <span className="total-amount">{formatUSD(total)}</span>
            </div>
            <button className="checkout-btn" onClick={handleCheckout}>
              {t('cart.goToCheckout')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartDrawer
