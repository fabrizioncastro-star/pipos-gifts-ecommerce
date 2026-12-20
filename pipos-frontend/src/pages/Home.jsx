import ProductCard from '../components/ProductCard'
import ComboCard from '../components/ComboCard'
import Carousel from '../components/Carousel'
import Reveal from '../components/Reveal'
import TrustStrip from '../components/TrustStrip'
import Seo, { SITE_URL, SITE_NAME } from '../components/Seo'
import { useProducts } from '../context/ProductsContext'
import { useCategories } from '../context/CategoriesContext'
import { useLanguage } from '../context/LanguageContext'
import { useStoreConfig } from '../context/StoreConfigContext'
import './Home.css'

// La dirección se guarda como un solo texto ("123 Example St, Chicago,
// IL 60639"). Para el schema.org de Google (SEO local: "florería cerca de
// mí", panel de Maps) conviene partirla en calle/ciudad/estado/CP. Si el
// formato no calza (dirección "rara"), se usa el texto completo como
// streetAddress y se omite el resto — nunca rompe el schema.
function parseAddress(direccion) {
  const partes = (direccion || '').split(',').map((p) => p.trim())
  if (partes.length < 3) return { streetAddress: direccion || '' }
  const [calle, ciudad, estadoCp] = partes
  const match = estadoCp.match(/^([A-Z]{2})\s+(\d{5})/)
  return {
    streetAddress: calle,
    addressLocality: ciudad,
    addressRegion: match ? match[1] : undefined,
    postalCode: match ? match[2] : undefined,
  }
}

function Home() {
  const { products } = useProducts()
  const { categories } = useCategories()
  const { t } = useLanguage()
  const { store } = useStoreConfig()

  const combos = products.filter((p) => p.isCombo)
  const catalogo = products.filter((p) => !p.isCombo)

  // Agrupa el catálogo por categoría. Los productos sin categoría
  // (o si todavía no se ha creado ninguna) caen en un grupo genérico.
  const sinCategoria = catalogo.filter((p) => !p.categoryId)
  const gruposPorCategoria = categories
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      items: catalogo.filter((p) => p.categoryId === cat.id),
    }))
    .filter((grupo) => grupo.items.length > 0)

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    name: SITE_NAME,
    image: `${SITE_URL}/images/logo.png`,
    url: SITE_URL,
    telephone: store.phone,
    email: store.email,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      ...parseAddress(store.address),
      addressCountry: 'US',
    },
    ...(store.lat && store.lng
      ? { geo: { '@type': 'GeoCoordinates', latitude: store.lat, longitude: store.lng } }
      : {}),
    sameAs: [store.instagram, store.facebook, store.tiktok].filter(Boolean),
  }

  return (
    <main className="home">
      <Seo
        title={t('home.seoTitle')}
        description={t('home.seoDescription')}
        path="/"
        jsonLd={localBusinessJsonLd}
      />

      <TrustStrip />

      {combos.length > 0 ? (
        <section className="combos container">
          <h2 className="section-title">{t('home.promotions')}</h2>
          <Carousel className="combos-track">
            {combos.map((combo) => (
              <ComboCard key={combo.id} combo={combo} />
            ))}
          </Carousel>
        </section>
      ) : (
        <section className="promos container">
          <div className="promo-banner">{t('home.promotions')}</div>
          <div className="promo-banner small">{t('home.promotions')}</div>
        </section>
      )}

      {gruposPorCategoria.length > 0 ? (
        <>
          {gruposPorCategoria.map((grupo) => (
            <section className="products-grid-section container" key={grupo.id}>
              <h2 className="section-title">{grupo.name}</h2>
              <div className="products-grid">
                {grupo.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          ))}

          {sinCategoria.length > 0 && (
            <section className="products-grid-section container">
              <h2 className="section-title">{t('home.productsTitle')}</h2>
              <div className="products-grid">
                {sinCategoria.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </>
      ) : catalogo.length > 0 && (
        <section className="products-grid-section container">
          <h2 className="section-title">{t('home.productsTitle')}</h2>
          <div className="products-grid">
            {catalogo.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <Reveal as="section" className="highlight container">
        <img src="/images/about/highlight-1.jpg" alt="" loading="lazy" decoding="async" width="400" height="280" />
        <div className="highlight-text">
          <p className="small-title">{t('home.highlightSmall')}</p>
          <h2>{t('home.highlightTitle')}</h2>
          <p>{t('home.highlightText')}</p>
        </div>
        <img src="/images/about/highlight-2.jpg" alt="" loading="lazy" decoding="async" width="400" height="280" />
      </Reveal>
    </main>
  )
}

export default Home
