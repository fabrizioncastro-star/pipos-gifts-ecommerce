import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { FaWhatsapp, FaPhoneAlt, FaShoppingCart, FaBars, FaTimes } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { useLanguage, otherLangUrl } from '../context/LanguageContext'
import CartDrawer from './CartDrawer'
import { useStoreConfig } from '../context/StoreConfigContext'
import { toWhatsappNumber } from '../utils/whatsapp'
import './Navbar.css'

function Navbar() {
  const { count } = useCart()
  const { t, lang, toggleLang } = useLanguage()
  const { store } = useStoreConfig()
  const location = useLocation()
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = ({ isActive }) => (isActive ? 'active' : '')
  const closeMenu = () => setMenuOpen(false)

  // Enlace real (no solo un botón) al equivalente en el otro idioma:
  // Google puede seguirlo y descubrir/indexar la variante bilingüe.
  const langHref = otherLangUrl(lang, location.pathname, location.search)
  function handleLangClick(e) {
    e.preventDefault()
    toggleLang()
  }

  return (
    <header className="navbar">
      <div className="navbar-top container">
        <NavLink to="/" className="logo" onClick={closeMenu}>
          <img src="/images/logo.png" alt="Pipo's Flowers & Gifts" width="140" height="48" />
        </NavLink>

        <input type="text" className="search" placeholder={t('nav.search')} aria-label={t('nav.search')} />

        <div className="navbar-icons">
          <a
            href={langHref}
            className="lang-toggle"
            onClick={handleLangClick}
            title="Language / Idioma"
            aria-label="Cambiar idioma"
            hrefLang={lang === 'es' ? 'en' : 'es'}
          >
            {lang === 'es' ? 'EN' : 'ES'}
          </a>
          <a href={`https://wa.me/${toWhatsappNumber(store.phone)}`} target="_blank" rel="noopener noreferrer" title={t('nav.whatsapp')} aria-label={t('nav.whatsapp')}>
            <FaWhatsapp />
          </a>
          <a href={`tel:${store.phone.replace(/[^\d+]/g, '')}`} title={t('nav.call')} aria-label={t('nav.call')}>
            <FaPhoneAlt />
          </a>
          <button className="cart-icon" title={t('nav.cart')} aria-label={t('nav.cart')} onClick={() => setCartOpen(true)}>
            <FaShoppingCart />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={t('common.menu')}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <nav className={`navbar-bottom ${menuOpen ? 'open' : ''}`}>
        <ul className="container nav-links">
          <li>
            <NavLink to="/" className={linkClass} onClick={closeMenu} end>
              {t('nav.home')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/contactos" className={linkClass} onClick={closeMenu}>
              {t('nav.contact')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/sobre-nosotros" className={linkClass} onClick={closeMenu}>
              {t('nav.about')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/seguimiento" className={linkClass} onClick={closeMenu}>
              {t('nav.tracking')}
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Navbar
