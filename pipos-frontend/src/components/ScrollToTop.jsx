import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Como es una SPA, cambiar de página no recarga el navegador, así que
// por defecto mantiene la posición de scroll anterior. Esto fuerza que
// cada cambio de ruta empiece arriba, como en un sitio normal.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // "instant" evita que se vea un scroll animado al cambiar de página
    // (el sitio usa scroll-behavior: smooth para los enlaces internos).
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export default ScrollToTop
