import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './LocationMap.css'

// Mapa real (Leaflet + OpenStreetMap): gratis y sin API key.
//   · center    → dónde se centra el mapa.
//   · pin       → {lat,lng} del marcador, o null si todavía no hay punto.
//   · draggable → el cliente puede arrastrar el pin o tocar el mapa para
//     marcar el punto exacto; avisa por onMove(lat, lng).
//
// El pin se dibuja con un SVG propio en vez del ícono por defecto de
// Leaflet, porque ese depende de imágenes que los empaquetadores rompen.
const pinIcon = L.divIcon({
  className: 'location-map-pin',
  html:
    '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">' +
    '<path fill="#f5187e" stroke="#ffffff" stroke-width="1.2" ' +
    'd="M12 1.5c-4 0-7.2 3.2-7.2 7.2 0 5.4 7.2 13.8 7.2 13.8s7.2-8.4 7.2-13.8c0-4-3.2-7.2-7.2-7.2z"/>' +
    '<circle cx="12" cy="8.7" r="2.6" fill="#ffffff"/></svg>',
  iconSize: [34, 34],
  iconAnchor: [17, 32],
})

const ZOOM_CON_PIN = 16
const ZOOM_SIN_PIN = 13

function LocationMap({ center, pin = null, draggable = false, onMove, height = 240 }) {
  const contenedor = useRef(null)
  const mapa = useRef(null)
  const marcador = useRef(null)
  const onMoveRef = useRef(onMove)

  // Mantiene el callback fresco sin recrear el mapa en cada render
  useEffect(() => {
    onMoveRef.current = onMove
  })

  useEffect(() => {
    if (mapa.current || !contenedor.current) return

    const m = L.map(contenedor.current, {
      scrollWheelZoom: false, // no secuestra el scroll de la página
    }).setView([center.lat, center.lng], pin ? ZOOM_CON_PIN : ZOOM_SIN_PIN)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(m)

    if (draggable) {
      m.on('click', (e) => onMoveRef.current?.(e.latlng.lat, e.latlng.lng))
    }

    mapa.current = m
    // El mapa suele montarse recién aparecido: recalcula su tamaño
    const t = setTimeout(() => m.invalidateSize(), 60)

    return () => {
      clearTimeout(t)
      m.remove()
      mapa.current = null
      marcador.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Crea, mueve o quita el pin según cambie desde fuera
  useEffect(() => {
    const m = mapa.current
    if (!m) return

    if (!pin) {
      if (marcador.current) {
        marcador.current.remove()
        marcador.current = null
      }
      return
    }

    if (!marcador.current) {
      const p = L.marker([pin.lat, pin.lng], { draggable, icon: pinIcon, keyboard: false }).addTo(m)
      if (draggable) {
        p.on('dragend', () => {
          const { lat, lng } = p.getLatLng()
          onMoveRef.current?.(lat, lng)
        })
      }
      marcador.current = p
      m.setView([pin.lat, pin.lng], ZOOM_CON_PIN)
    } else {
      marcador.current.setLatLng([pin.lat, pin.lng])
      m.setView([pin.lat, pin.lng], Math.max(m.getZoom(), ZOOM_CON_PIN))
    }
  }, [pin, draggable])

  return <div className="location-map" style={{ height }} ref={contenedor} />
}

export default LocationMap
