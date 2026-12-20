import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaCheck } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { effectivePrice, hasDiscount, productImage, requiresDetail } from '../utils/pricing'
import './ProductCard.css'

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)

  const unitPrice = effectivePrice(product)
  const discounted = hasDiscount(product)
  const image = productImage(product)

  function cartProduct() {
    return { ...product, price: unitPrice, image }
  }

  // Si el producto tiene extras, no se añade directo: mandamos al
  // cliente a la página de detalle para que elija cuáles quiere.
  function handleAddToCart() {
    if (requiresDetail(product)) {
      navigate(`/producto/${product.id}`)
      return
    }
    addToCart(cartProduct(), 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 700)
  }

  // "Comprar Ahora" desde la tarjeta siempre lleva al detalle del
  // producto (cantidad, extras, fotos) en vez de saltar directo al
  // checkout — así el cliente revisa el producto antes de pagar.
  function handleBuyNow() {
    navigate(`/producto/${product.id}`)
  }

  return (
    <div className="product-card">
      <Link to={`/producto/${product.id}`} className="product-card-image">
        {discounted && <span className="card-discount-badge">-{product.discountPercent}%</span>}
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width="300"
          height="375"
        />
      </Link>

      <div className="product-card-body">
        <Link to={`/producto/${product.id}`} className="product-link">
          <h3>{product.name}</h3>
        </Link>

        {discounted ? (
          <p className="price">
            <s className="price-was">{formatUSD(product.price)}</s> {formatUSD(unitPrice)}
          </p>
        ) : (
          <p className="price">{formatUSD(unitPrice)}</p>
        )}

        <button className="buy-now" onClick={handleBuyNow}>{t('product.buyNow')}</button>
        <button
          className={`add-cart ${added ? 'added' : ''}`}
          onClick={handleAddToCart}
        >
          {added ? (
            <>
              {t('product.added')} <FaCheck className="check-icon" />
            </>
          ) : (
            t('product.addToCart')
          )}
        </button>
      </div>
    </div>
  )
}

export default ProductCard
