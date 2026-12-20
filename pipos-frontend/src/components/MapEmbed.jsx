import './MapEmbed.css'

// Mapa de Google incrustado (el mismo que usa la página Contactos).
// No necesita API key, pero es SOLO PARA MOSTRAR: no puede avisar dónde
// tocó el cliente, así que sirve para ubicaciones fijas (la tienda), no
// para elegir una dirección.
function MapEmbed({ query, title, height = 220 }) {
  if (!query) return null

  return (
    <div className="map-embed" style={{ height }}>
      <iframe
        title={title}
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
        width="100%"
        height={height}
        style={{ border: 0 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}

export default MapEmbed
