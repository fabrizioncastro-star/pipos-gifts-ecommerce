import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { FaCheck, FaImage, FaWhatsapp } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { useProducts } from '../context/ProductsContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import { useLanguage, formatUSD } from '../context/LanguageContext'
import { effectivePrice, hasDiscount, productImages, productImage } from '../utils/pricing'
import { toWhatsappNumber } from '../utils/whatsapp'
import ProductCard from '../components/ProductCard'
import Seo, { SITE_URL, SITE_NAME } from '../components/Seo'
import './ProductDetail.css'

function ProductDetail() {
  const { id } = useParams()
  const { products, loaded } = useProducts()
  const { t } = useLanguage()
  const product = products.find((p) => p.id === Number(id))
  const { addToCart } = useCart()
  const { store } = useStoreConfig()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [extraQtys, setExtraQtys] = useState({}) // { [extraId]: qty }
  const [activeImage, setActiveImage] = useState(0)
  const [chosenOptions, setChosenOptions] = useState({}) // { [nombreGrupo]: valor }
  const [dedication, setDedication] = useState('')

  // Mientras el API responde, no mostrar "no encontrado" por error
  if (!loaded) {
    return <div className="route-loading">…</div>
  }

  if (!product) {
    return (
      <main className="product-detail container">
        <Seo title={t('product.notFound')} description={t('product.notFound')} noindex />
        <p>{t('product.notFound')}</p>
        <Link to="/">{t('product.backToStore')}</Link>
      </main>
    )
  }

  const gallery = productImages(product)
  const mainImage = gallery[Math.min(activeImage, gallery.length - 1)] || ''
  const unitPrice = effectivePrice(product)
  const discounted = hasDiscount(product)
  const availableExtras = product.hasExtras ? product.extras || [] : []
  const optionGroups = product.options || []
  const dedicationMax = product.dedicationMaxWords || 0

  const dedicationWords = dedication.trim() === ''
    ? 0
    : dedication.trim().split(/\s+/).length

  function handleDedicationChange(e) {
    const texto = e.target.value
    const palabras = texto.trim() === '' ? [] : texto.trim().split(/\s+/)
    if (palabras.length <= dedicationMax) {
      setDedication(texto)
    } else {
      // Recorta al límite de palabras permitido
      setDedication(palabras.slice(0, dedicationMax).join(' '))
    }
  }

  function buildSelectedOptions() {
    // Cada grupo usa su primera opción como valor por defecto
    return optionGroups.map((g) => ({
      name: g.name,
      choice: chosenOptions[g.name] ?? g.choices[0],
    }))
  }

  function setExtraQty(extraId, value) {
    setExtraQtys((prev) => ({ ...prev, [extraId]: Math.max(0, value) }))
  }

  function buildSelectedExtras() {
    return availableExtras
      .map((e) => ({ id: e.id, name: e.name, price: e.price, qty: extraQtys[e.id] || 0 }))
      .filter((e) => e.qty > 0)
  }

  const extrasSubtotal = buildSelectedExtras().reduce((sum, e) => sum + e.price * e.qty, 0)
  const grandTotal = unitPrice * qty + extrasSubtotal

  // Al carrito siempre va el precio efectivo (con descuento aplicado)
  // y la imagen principal.
  function cartProduct() {
    return { ...product, price: unitPrice, image: productImage(product) }
  }

  function handleAddToCart() {
    addToCart(cartProduct(), qty, buildSelectedExtras(), buildSelectedOptions(), dedication)
    setAdded(true)
    setTimeout(() => setAdded(false), 700)
  }

  function handleBuyNow() {
    addToCart(cartProduct(), qty, buildSelectedExtras(), buildSelectedOptions(), dedication)
    navigate('/checkout')
  }

  const otherProducts = products.filter((p) => p.id !== product.id)
  const productUrl = `${SITE_URL}/producto/${product.id}`
  // Descripción de respaldo: si el producto no tiene una escrita, un
  // meta description vacío es peor para SEO que una genérica con el precio.
  const seoDescription = product.description?.trim() || `${product.name} — ${formatUSD(unitPrice)}. ${t('common.checkoutSeoDescription')}`

  const whatsappInquiryMsg = t('product.whatsappInquiryMsg')
    .replace('{product}', product.name)
    .replace('{url}', productUrl)
  const whatsappInquiryUrl = `https://wa.me/${toWhatsappNumber(store.phone)}?text=${encodeURIComponent(whatsappInquiryMsg)}`

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: seoDescription,
    image: mainImage.startsWith('http') ? mainImage : `${SITE_URL}${mainImage}`,
    sku: String(product.id),
    brand: { '@type': 'Brand', name: SITE_NAME },
    url: productUrl,
    offers: {
      '@type': 'Offer',
      url: productUrl,
      price: unitPrice.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: product.name, item: productUrl },
    ],
  }

  return (
    <main className="product-detail">
      <Seo
        title={product.name}
        description={seoDescription}
        path={`/producto/${product.id}`}
        image={mainImage}
        jsonLd={[productJsonLd, breadcrumbJsonLd]}
      />

      <section className="product-main container">
        <div className="product-gallery">
          <div className="product-image">
            {discounted && <span className="discount-badge">-{product.discountPercent}%</span>}
            <img src={mainImage} alt={product.name} width="600" height="600" decoding="async" />
          </div>
          {gallery.length > 1 && (
            <div className="gallery-thumbs">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  className={`gallery-thumb ${i === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(i)}
                  aria-label={`Foto ${i + 1}`}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>

          {discounted ? (
            <p className="price">
              <s className="price-original">{formatUSD(product.price)}</s>
              {formatUSD(unitPrice)}
              <span className="price-save">-{product.discountPercent}%</span>
            </p>
          ) : (
            <p className="price">{formatUSD(unitPrice)}</p>
          )}

          <p className="description">{product.description}</p>

          <div className="qty-control">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-">−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} aria-label="+">+</button>
          </div>

          {availableExtras.length > 0 && (
            <div className="extras-section">
              <p className="extras-section-title">{t('product.extrasTitle')}</p>
              {availableExtras.map((extra) => (
                <div className="extras-row" key={extra.id}>
                  {extra.images?.length > 0 ? (
                    <img className="extras-row-img" src={extra.images[0]} alt={extra.name} />
                  ) : (
                    <span className="extras-row-img placeholder"><FaImage /></span>
                  )}
                  <span className="extras-row-name">
                    {extra.name}
                    <span className="extras-row-price"> +{formatUSD(extra.price)}</span>
                  </span>
                  <div className="qty-control small">
                    <button onClick={() => setExtraQty(extra.id, (extraQtys[extra.id] || 0) - 1)} aria-label="-">−</button>
                    <span>{extraQtys[extra.id] || 0}</span>
                    <button onClick={() => setExtraQty(extra.id, (extraQtys[extra.id] || 0) + 1)} aria-label="+">+</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {optionGroups.length > 0 && (
            <div className="extras-section">
              <p className="extras-section-title">{t('product.optionsTitle')}</p>
              {optionGroups.map((g) => (
                <div className="option-group" key={g.name}>
                  <label className="option-label">{g.name}</label>
                  <select
                    className="option-select"
                    value={chosenOptions[g.name] ?? g.choices[0]}
                    onChange={(e) =>
                      setChosenOptions((prev) => ({ ...prev, [g.name]: e.target.value }))
                    }
                  >
                    {g.choices.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {dedicationMax > 0 && (
            <div className="extras-section">
              <p className="extras-section-title">{t('product.dedicationTitle')}</p>
              <textarea
                className="dedication-input"
                rows={3}
                placeholder={t('product.dedicationPlaceholder')}
                value={dedication}
                onChange={handleDedicationChange}
              />
              <p className="dedication-counter">
                {dedicationWords}/{dedicationMax} {t('product.words')}
              </p>
            </div>
          )}

          <p className="grand-total">{t('checkout.payment.total')}: {formatUSD(grandTotal)}</p>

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
          <a
            className="whatsapp-inquiry"
            href={whatsappInquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp /> {t('product.whatsappInquiry')}
          </a>
        </div>
      </section>

      <section className="related-products container">
        <h2>{t('product.relatedTitle')}</h2>
        <div className="related-grid">
          {otherProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default ProductDetail
