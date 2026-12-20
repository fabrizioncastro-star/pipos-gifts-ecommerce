// Geocodificación y autocompletado de direcciones gratuitos, sin cuenta
// ni API key:
//   · searchAddresses() → autocompletado mientras el cliente escribe
//     (Photon / OpenStreetMap). Devuelve sugerencias con coordenadas.
//   · geocodeAddress()   → respaldo: ubica una dirección escrita a mano
//     (Nominatim / OpenStreetMap).
// Más adelante se puede migrar a Google sin cambiar la firma.

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const PHOTON_URL = 'https://photon.komoot.io/api/'
const PHOTON_REVERSE_URL = 'https://photon.komoot.io/reverse'

// Nombre completo del estado → código de 2 letras (Photon devuelve el
// nombre completo, pero el formato de EE.UU. usa el código).
const US_STATES = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA',
  Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC',
  Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL',
  Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA',
  Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV',
  'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY',
  'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK',
  Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
  'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
}

function stateCode(nombre) {
  if (!nombre) return ''
  if (nombre.length === 2) return nombre.toUpperCase()
  return US_STATES[nombre] || nombre
}

// Convierte una "feature" de Photon en una dirección estructurada.
function featureToAddress(f) {
  const p = f.properties || {}
  const coords = f.geometry?.coordinates || []
  const lng = parseFloat(coords[0])
  const lat = parseFloat(coords[1])
  const calle = [p.housenumber, p.street || p.name].filter(Boolean).join(' ')
  const ciudad = p.city || p.town || p.village || p.municipality || p.county || ''
  return {
    line1: calle || p.name || '',
    city: ciudad,
    state: stateCode(p.state),
    zip: p.postcode || '',
    lat,
    lng,
  }
}

// Autocompletado: sugiere direcciones reales de EE.UU. mientras el
// cliente escribe. Sesga los resultados hacia la tienda para que las
// direcciones cercanas aparezcan primero. Falla en silencio (devuelve
// []), así el cliente siempre puede escribir a mano y calcular igual.
export async function searchAddresses(query, bias) {
  const q = (query || '').trim()
  if (q.length < 3) return []

  let url = `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=6&lang=en`
  if (bias && Number.isFinite(bias.lat) && Number.isFinite(bias.lng)) {
    url += `&lat=${bias.lat}&lon=${bias.lng}`
  }

  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) return []
    const data = await res.json()
    const feats = Array.isArray(data.features) ? data.features : []
    return feats
      .filter((f) => (f.properties?.countrycode || '').toUpperCase() === 'US')
      .map(featureToAddress)
      .filter((a) => a.line1 && Number.isFinite(a.lat) && Number.isFinite(a.lng))
  } catch {
    return []
  }
}

export async function geocodeAddress(address) {
  const url = `${NOMINATIM_URL}?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(address)}`
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  })

  if (!res.ok) {
    const err = new Error('geocode_failed')
    err.code = 'errorGeocode'
    throw err
  }

  const results = await res.json()
  if (!results.length) {
    const err = new Error('address_not_found')
    err.code = 'errorNotFound'
    throw err
  }

  return {
    lat: parseFloat(results[0].lat),
    lng: parseFloat(results[0].lon),
    displayName: results[0].display_name,
  }
}

// Geocodificación inversa: coordenadas → dirección. Se usa cuando el
// cliente mueve el pin en el mapa, para reescribir su dirección con la
// del punto exacto que eligió. Devuelve null si no se pudo resolver.
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`${PHOTON_REVERSE_URL}?lat=${lat}&lon=${lng}&lang=en`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = await res.json()
    const f = Array.isArray(data.features) ? data.features[0] : null
    if (!f) return null
    const dir = featureToAddress(f)
    return dir.line1 ? dir : null
  } catch {
    return null
  }
}

const EARTH_RADIUS_MILES = 3958.8

function toRad(deg) {
  return (deg * Math.PI) / 180
}

// Distancia en línea recta (fórmula de Haversine) entre dos puntos.
export function distanceInMiles(origin, destination) {
  const dLat = toRad(destination.lat - origin.lat)
  const dLng = toRad(destination.lng - origin.lng)
  const lat1 = toRad(origin.lat)
  const lat2 = toRad(destination.lat)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return EARTH_RADIUS_MILES * c
}
