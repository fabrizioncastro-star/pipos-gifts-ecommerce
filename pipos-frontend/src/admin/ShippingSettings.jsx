import { useState, useEffect } from 'react'
import { FaTruck, FaPercent } from 'react-icons/fa'
import { useShippingConfig } from '../context/ShippingConfigContext'
import { useToast } from '../context/ToastContext'
import './ShippingSettings.css'

function ShippingSettings() {
  const { config, updateConfig } = useShippingConfig()
  const { showToast } = useToast()
  const [baseRate, setBaseRate] = useState(config.baseRate)
  const [perMileRate, setPerMileRate] = useState(config.perMileRate)
  const [taxPercent, setTaxPercent] = useState(config.taxPercent)

  // Cuando el API devuelve las tarifas reales, refresca el formulario
  useEffect(() => {
    setBaseRate(config.baseRate)
    setPerMileRate(config.perMileRate)
    setTaxPercent(config.taxPercent)
  }, [config])

  async function handleSubmit(e) {
    e.preventDefault()
    const ok = await updateConfig({
      baseRate: Number(baseRate),
      perMileRate: Number(perMileRate),
      taxPercent: taxPercent === '' ? 0 : Number(taxPercent),
    })
    if (ok) showToast('Configuración actualizada.', 'success')
  }

  return (
    <div className="shipping-settings-page">
      <h1>Configuración de envío e impuestos</h1>
      <p className="shipping-intro">
        El costo de envío que se le cobra al cliente es el <strong>mayor</strong> entre la
        tarifa base y el costo por milla multiplicado por la distancia. El sales tax se
        aplica sobre (subtotal + envío) con la tasa que definas abajo.
      </p>

      <form className="shipping-form" onSubmit={handleSubmit}>
        <label>Tarifa base de envío (USD)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={baseRate}
          onChange={(e) => setBaseRate(e.target.value)}
          required
        />

        <label>Costo por milla (USD)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={perMileRate}
          onChange={(e) => setPerMileRate(e.target.value)}
          required
        />

        <div className="shipping-preview">
          <FaTruck />
          <span>
            Fórmula: <code>max({Number(baseRate) || 0}, millas × {Number(perMileRate) || 0})</code>
          </span>
        </div>

        <label>Sales tax (%)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          max="25"
          value={taxPercent}
          onChange={(e) => setTaxPercent(e.target.value)}
          placeholder="Ej. 10.25 (Chicago)"
        />

        <div className="shipping-preview tax-preview">
          <FaPercent />
          <span>
            Deja en 0 si todavía no vas a cobrar impuestos. Este % se suma sobre el
            subtotal más el envío en cada pedido.
          </span>
        </div>

        <button type="submit" className="btn-primary">
          Guardar cambios
        </button>
      </form>
    </div>
  )
}

export default ShippingSettings
