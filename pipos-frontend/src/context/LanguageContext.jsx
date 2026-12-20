import { createContext, useContext, useEffect, useState } from 'react'
import { translations } from '../i18n/translations'

const LanguageContext = createContext(null)
const STORAGE_KEY = 'pipos_lang'

// Esquema de idioma pensado para SEO bilingüe real:
//  · Sin parámetro (?lang=es) → inglés (idioma por defecto/"x-default").
//  · ?lang=es → español.
// Así Google indexa DOS URLs distintas y rankeables por separado para
// "florist chicago" (inglés) y "florería chicago" (español), en vez de
// una sola URL cuyo idioma cambia según quién la visite.
function getUrlLang() {
  if (typeof window === 'undefined') return null
  const param = new URLSearchParams(window.location.search).get('lang')
  return param === 'es' || param === 'en' ? param : null
}

function getInitialLang() {
  const fromUrl = getUrlLang()
  if (fromUrl) return fromUrl
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'es' || stored === 'en') return stored
  // Sin URL ni preferencia guardada: detecta el idioma del navegador
  // (por defecto inglés, mercado EE.UU.). Solo aplica en la primera
  // visita real de una persona — un rastreador sin idioma cae en inglés.
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

// Refleja el idioma actual en la URL visible (sin recargar la página):
// inglés = sin parámetro, español = ?lang=es. Así el botón de idioma es
// un enlace real y compartible, no solo un estado interno de React.
function syncUrl(lang) {
  const url = new URL(window.location.href)
  if (lang === 'es') {
    url.searchParams.set('lang', 'es')
  } else {
    url.searchParams.delete('lang')
  }
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang)
    document.documentElement.lang = lang
    syncUrl(lang)
  }, [lang])

  function setLang(next) {
    setLangState(next)
  }

  // t('home.testimonialsTitle') -> string; devuelve la clave si no existe
  function t(path) {
    const value = path
      .split('.')
      .reduce((obj, key) => (obj ? obj[key] : undefined), translations[lang])
    return value === undefined ? path : value
  }

  function toggleLang() {
    setLangState((prev) => (prev === 'es' ? 'en' : 'es'))
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}

// URL de la variante en el otro idioma para el path actual — útil para
// que el selector de idioma sea un <a href> real y rastreable.
export function otherLangUrl(currentLang, pathname, search) {
  const params = new URLSearchParams(search)
  if (currentLang === 'es') {
    params.delete('lang')
  } else {
    params.set('lang', 'es')
  }
  const query = params.toString()
  return pathname + (query ? `?${query}` : '')
}

// Helper de moneda — el sitio opera en dólares estadounidenses (USD).
export function formatUSD(value) {
  return `$${Number(value).toFixed(2)}`
}
