import { useState, useRef, useEffect } from 'react'
import { FaTruck, FaStore, FaSpinner, FaMapMarkerAlt } from 'react-icons/fa'
import { useShippingConfig } from '../../context/ShippingConfigContext'
import { useLanguage, formatUSD } from '../../context/LanguageContext'
import { geocodeAddress, searchAddresses, reverseGeocode, distanceInMiles } from '../../utils/geocode'
import { useStoreConfig } from '../../context/StoreConfigContext'
import LocationMap from '../LocationMap'
import MapEmbed from '../MapEmbed'
import './DeliveryStep.css'

// El cliente escribe su dirección y elige una sugerencia real (Photon /
// OpenStreetMap, gratis y sin API key): así queda bien escrita y con
// coordenadas exactas. El mapa le deja confirmar que el pin cayó donde
// vive. Si su dirección no aparece, puede escribirla a mano y calcular
// igual (respaldo por geocodificación).
function DeliveryStep({ onContinue, onBack }) {
  const { calculateShippingCost } = useShippingConfig()
  const { store } = useStoreConfig()
  const { t } = useLanguage()
  const [method, setMethod] = useState('delivery') // 'delivery' | 'pickup'
  const [street, setStreet] = useState('')
  const [unit, setUnit] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zip, setZip] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null) // { miles, cost, lat, lng }

  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const pickedCoords = useRef(null) // coords de la sugerencia elegida
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function resetCalculo() {
    pickedCoords.current = null
    setResult(null)
    setError('')
  }

  function handleStreetChange(valor) {
    setStreet(valor)
    resetCalculo()
    clearTimeout(timer.current)

    if (valor.trim().length < 3) {
      setSuggestions([])
      setSearched(false)
      return
    }
    // Espera a que deje de escribir para no llamar al servicio en cada tecla
    timer.current = setTimeout(async () => {
      setSearching(true)
      const lista = await searchAddresses(valor, { lat: store.lat, lng: store.lng })
      setSuggestions(lista)
      setShowSuggestions(true)
      setSearched(true)
      setSearching(false)
    }, 350)
  }

  function pickSuggestion(s) {
    clearTimeout(timer.current)
    setStreet(s.line1)
    setCity(s.city)
    setState(s.state)
    setZip(s.zip)
    setSuggestions([])
    setShowSuggestions(false)
    setSearched(false)
    setError('')

    // Ya tenemos coordenadas exactas: se calcula el envío al instante
    pickedCoords.current = { lat: s.lat, lng: s.lng }
    const miles = distanceInMiles(store, pickedCoords.current)
    setResult({ miles, cost: calculateShippingCost(miles), lat: s.lat, lng: s.lng })
  }

  // El cliente arrastró el pin (o tocó el mapa): ese punto manda. Se
  // recalcula el envío al instante y se reescribe la dirección con la
  // del punto elegido.
  async function handlePinMove(lat, lng) {
    pickedCoords.current = { lat, lng }
    const miles = distanceInMiles(store, { lat, lng })
    setResult({ miles, cost: calculateShippingCost(miles), lat, lng })
    setError('')

    const dir = await reverseGeocode(lat, lng)
    if (dir) {
      setStreet(dir.line1)
      if (dir.city) setCity(dir.city)
      if (dir.state) setState(dir.state)
      if (dir.zip) setZip(dir.zip)
    }
  }

  async function handleCalculate(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    setShowSuggestions(false)

    try {
      const destino =
        pickedCoords.current ||
        (await geocodeAddress(`${street}, ${city}, ${state} ${zip}, USA`))
      const miles = distanceInMiles(store, destino)
      setResult({
        miles,
        cost: calculateShippingCost(miles),
        lat: destino.lat,
        lng: destino.lng,
      })
    } catch (err) {
      setError(t(`checkout.delivery.${err.code || 'errorGeneric'}`))
    } finally {
      setLoading(false)
    }
  }

  function handleContinue() {
    if (method === 'pickup') {
      onContinue({ type: 'pickup', address: null, miles: 0, cost: 0 })
    } else if (result) {
      const calle = unit.trim() ? `${street}, ${unit.trim()}` : street
      onContinue({
        type: 'delivery',
        address: `${calle}, ${city}, ${state} ${zip}`,
        miles: result.miles,
        cost: result.cost,
      })
    }
  }

  const canContinue = method === 'pickup' || (method === 'delivery' && result)

  // El mapa se muestra desde el inicio: sin dirección aún, centrado en la
  // zona de la tienda y sin pin, listo para que el cliente toque dónde va.
  const tiendaOk = Number.isFinite(store.lat) && Number.isFinite(store.lng)
  const centroTienda = { lat: store.lat, lng: store.lng }
  const pinEntrega = result ? { lat: result.lat, lng: result.lng } : null

  return (
    <div className="delivery-step">
      <h2>{t('checkout.delivery.title')}</h2>

      <div className="method-options">
        <button
          className={`method-card ${method === 'delivery' ? 'selected' : ''}`}
          onClick={() => { setMethod('delivery'); resetCalculo() }}
        >
          <FaTruck />
          <span>{t('checkout.delivery.delivery')}</span>
        </button>
        <button
          className={`method-card ${method === 'pickup' ? 'selected' : ''}`}
          onClick={() => { setMethod('pickup'); resetCalculo() }}
        >
          <FaStore />
          <span>{t('checkout.delivery.pickup')}</span>
        </button>
      </div>

      {method === 'pickup' && (
        <>
          <div className="pickup-info">
            {/* Sin loading="lazy": solo se renderiza si el cliente elige
                recojo, y entonces se ve de inmediato — diferirla no ahorra
                nada y algunos navegadores no la llegan a cargar. */}
            <img
              className="pickup-photo"
              src="/images/store/fachada.jpg"
              alt={t('checkout.delivery.pickupPhotoAlt')}
              decoding="async"
              width="500"
              height="320"
            />
            <p>{t('checkout.delivery.pickupAt')}</p>
            <p className="pickup-address">{store.address}</p>
          </div>
          <div className="pickup-map">
            <MapEmbed
              query={store.mapQuery || store.address}
              title={t('checkout.delivery.pickupMapTitle')}
              height={240}
            />
            <p className="address-map-hint">{t('checkout.delivery.pickupMapHint')}</p>
          </div>
        </>
      )}

      {method === 'delivery' && (
        <form className="address-form" onSubmit={handleCalculate}>
          <label htmlFor="delivery-street">{t('checkout.delivery.address')}</label>
          <div className="address-autocomplete">
            <input
              id="delivery-street"
              type="text"
              value={street}
              onChange={(e) => handleStreetChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              placeholder={t('checkout.delivery.searchPlaceholder')}
              autoComplete="off"
              required
            />
            {searching && <FaSpinner className="address-spinner spin" />}

            {showSuggestions && suggestions.length > 0 && (
              <ul className="address-suggestions">
                {suggestions.map((s, i) => (
                  <li key={`${s.line1}-${s.zip}-${i}`}>
                    {/* onMouseDown: se dispara antes del blur del input */}
                    <button
                      type="button"
                      className="address-suggestion"
                      onMouseDown={() => pickSuggestion(s)}
                    >
                      <FaMapMarkerAlt />
                      <span>
                        <span className="address-suggestion-main">{s.line1}</span>
                        <span className="address-suggestion-sub">
                          {[s.city, [s.state, s.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="address-hint">
            {searched && !searching && suggestions.length === 0
              ? t('checkout.delivery.noSuggestions')
              : t('checkout.delivery.addressHint')}
          </p>

          {tiendaOk && (
            <div className="delivery-map">
              <LocationMap
                center={pinEntrega || centroTienda}
                pin={pinEntrega}
                draggable
                onMove={handlePinMove}
                height={260}
              />
              <p className="address-map-hint">
                {result ? t('checkout.delivery.mapHint') : t('checkout.delivery.mapHintEmpty')}
              </p>
            </div>
          )}

          <label htmlFor="delivery-unit">{t('checkout.delivery.unit')}</label>
          <input
            id="delivery-unit"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder={t('checkout.delivery.unitPlaceholder')}
            maxLength={80}
          />

          <div className="address-row">
            <div>
              <label htmlFor="delivery-city">{t('checkout.delivery.city')}</label>
              <input
                id="delivery-city"
                type="text"
                value={city}
                onChange={(e) => { setCity(e.target.value); resetCalculo() }}
                placeholder="Chicago"
                required
              />
            </div>
            <div>
              <label htmlFor="delivery-state">{t('checkout.delivery.state')}</label>
              <input
                id="delivery-state"
                type="text"
                value={state}
                onChange={(e) => { setState(e.target.value); resetCalculo() }}
                placeholder="IL"
                maxLength={2}
                required
              />
            </div>
            <div>
              <label htmlFor="delivery-zip">{t('checkout.delivery.zip')}</label>
              <input
                id="delivery-zip"
                type="text"
                value={zip}
                onChange={(e) => { setZip(e.target.value); resetCalculo() }}
                placeholder="60639"
                required
              />
            </div>
          </div>

          {!result && (
            <button type="submit" className="calc-btn" disabled={loading}>
              {loading ? <FaSpinner className="spin" /> : t('checkout.delivery.calculate')}
            </button>
          )}

          {error && <p className="address-error">{error}</p>}

          {result && (
            <div className="shipping-result">
              <p>{t('checkout.delivery.estimatedDistance')}: {result.miles.toFixed(1)} {t('checkout.delivery.miles')}</p>
              <p className="shipping-cost">{t('checkout.delivery.shippingCost')}: {formatUSD(result.cost)}</p>
            </div>
          )}
        </form>
      )}

      <div className="delivery-actions">
        <button className="btn-secondary" onClick={onBack}>{t('checkout.delivery.back')}</button>
        <button className="btn-continue" disabled={!canContinue} onClick={handleContinue}>
          {t('checkout.delivery.continueBtn')}
        </button>
      </div>
    </div>
  )
}

export default DeliveryStep
