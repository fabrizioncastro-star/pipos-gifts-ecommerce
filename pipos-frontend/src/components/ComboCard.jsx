import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaCheck } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { effectivePrice, hasDiscount, productImage, requiresDetail } from '../utils/pricing'
import './ComboCard.css'

function ComboCard({ combo }) {
  const { addToCart } = useCart()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)

  const unitPrice = effectivePrice(combo)
  const discounted = hasDiscount(combo)
  const image = productImage(combo)

  function handleAddToCart() {
    if (requiresDetail(combo)) {
      navigate(`/producto/${combo.id}`)
      return
    }
    addToCart({ ...combo, price: unitPrice, image }, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 700)
  }

  // "Comprar Ahora" desde la tarjeta siempre lleva al detalle del
  // combo en vez de saltar directo al checkout.
  function handleBuyNow() {
    navigate(`/producto/${combo.id}`)
  }

  return (
    <div className="combo-card">
      <Link to={`/producto/${combo.id}`} className="combo-image">
        <img
          src={image}
          alt={combo.name}
          loading="lazy"
          decoding="async"
          width="240"
          height="300"
        />
      </Link>

      <div className="combo-body">
        <span className="combo-eyebrow">{t('home.specialOffer')}</span>
        <h3>{combo.name}</h3>
        {discounted ? (
          <p className="combo-price">
            <s className="combo-price-was">{formatUSD(combo.price)}</s> {formatUSD(unitPrice)}
          </p>
        ) : (
          <p className="combo-price">{formatUSD(unitPrice)}</p>
        )}
        <div className="combo-actions">
          <button className="combo-buy" onClick={handleBuyNow}>
            {t('product.buyNow')}
          </button>
          <button
            className={`combo-add ${added ? 'added' : ''}`}
            onClick={handleAddToCart}
          >
            {added ? (
              <>
                {t('product.added')} <FaCheck />
              </>
            ) : (
              t('product.addToCart')
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ComboCard
