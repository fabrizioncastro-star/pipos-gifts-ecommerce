import { useRef, useState, useEffect, Children, useCallback } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { useLanguage } from '../context/LanguageContext'
import './Carousel.css'

// Carrusel horizontal con scroll-snap, exactamente 2 elementos visibles
// por vista (sin que se asome el siguiente). Se mueve solo (autoplay) y
// se pausa al interactuar (hover / touch).
function Carousel({ children, className = '', autoPlay = true, intervalMs = 4000 }) {
  const { t } = useLanguage()
  const trackRef = useRef(null)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [paused, setPaused] = useState(false)
  const itemCount = Children.count(children)

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanScrollPrev(el.scrollLeft > 4)
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateArrows()
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', updateArrows, { passive: true })
    window.addEventListener('resize', updateArrows)
    return () => {
      el.removeEventListener('scroll', updateArrows)
      window.removeEventListener('resize', updateArrows)
    }
  }, [itemCount, updateArrows])

  function scrollByCard(direction) {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector('.carousel-item')
    const cardWidth = card ? card.getBoundingClientRect().width + 24 : el.clientWidth
    el.scrollBy({ left: direction * cardWidth, behavior: 'smooth' })
  }

  // Avance automático: si llegó al final, vuelve suavemente al inicio.
  useEffect(() => {
    if (!autoPlay || paused || itemCount <= 2) return

    const id = setInterval(() => {
      const el = trackRef.current
      if (!el) return
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        scrollByCard(1)
      }
    }, intervalMs)

    return () => clearInterval(id)
  }, [autoPlay, paused, itemCount, intervalMs])

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {canScrollPrev && (
        <button
          className="carousel-arrow prev"
          onClick={() => scrollByCard(-1)}
          aria-label={t('common.previous')}
        >
          <FaChevronLeft />
        </button>
      )}

      <div className={`carousel-track ${className}`} ref={trackRef}>
        {Children.map(children, (child) => (
          <div className="carousel-item">{child}</div>
        ))}
      </div>

      {canScrollNext && (
        <button
          className="carousel-arrow next"
          onClick={() => scrollByCard(1)}
          aria-label={t('common.next')}
        >
          <FaChevronRight />
        </button>
      )}
    </div>
  )
}

export default Carousel
