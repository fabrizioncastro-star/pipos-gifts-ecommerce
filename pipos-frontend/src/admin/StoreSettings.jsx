import { useState, useEffect } from 'react'
import { useStoreConfig } from '../context/StoreConfigContext'
import { useToast } from '../context/ToastContext'
import './StoreSettings.css'

function StoreSettings() {
  const { store, updateStore } = useStoreConfig()
  const { showToast } = useToast()
  const [form, setForm] = useState(store)

  // Cuando el API devuelve los datos reales, refresca el formulario
  useEffect(() => {
    setForm(store)
  }, [store])

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const ok = await updateStore({ ...form, mapQuery: form.address })
    if (ok) showToast('Datos de la tienda actualizados.', 'success')
  }

  return (
    <div className="store-settings-page">
      <h1>Datos de la tienda</h1>
      <p className="store-intro">
        Esta información aparece en el sitio (Contactos, footer, navbar) y el punto
        de partida (lat/lng) se usa para calcular el costo de envío por distancia.
      </p>

      <form className="store-form" onSubmit={handleSubmit}>
        <label>Dirección</label>
        <input type="text" value={form.address} onChange={(e) => handleChange('address', e.target.value)} required />

        <label>Teléfono</label>
        <input type="text" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} required />

        <label>Correo electrónico</label>
        <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} required />

        <label>Instagram (URL)</label>
        <input type="url" value={form.instagram} onChange={(e) => handleChange('instagram', e.target.value)} />

        <label>Facebook (URL)</label>
        <input type="url" value={form.facebook || ''} onChange={(e) => handleChange('facebook', e.target.value)} />

        <label>TikTok (URL)</label>
        <input type="url" value={form.tiktok || ''} onChange={(e) => handleChange('tiktok', e.target.value)} />

        <div className="store-row">
          <div>
            <label>Latitud</label>
            <input type="number" step="0.0000001" value={form.lat} onChange={(e) => handleChange('lat', Number(e.target.value))} required />
          </div>
          <div>
            <label>Longitud</label>
            <input type="number" step="0.0000001" value={form.lng} onChange={(e) => handleChange('lng', Number(e.target.value))} required />
          </div>
        </div>
        <p className="store-hint">
          Tip: ábrelo en Google Maps, click derecho sobre tu local → copia las coordenadas.
        </p>

        <button type="submit" className="btn-primary">Guardar cambios</button>
      </form>
    </div>
  )
}

export default StoreSettings
