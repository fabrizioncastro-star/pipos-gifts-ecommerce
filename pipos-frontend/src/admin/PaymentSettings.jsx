import { useState, useEffect } from 'react'
import { FaPlus, FaTrashAlt, FaMoneyCheckAlt } from 'react-icons/fa'
import { useStoreConfig } from '../context/StoreConfigContext'
import { useToast } from '../context/ToastContext'
import './PaymentSettings.css'

// Configuración de métodos de pago manuales (Zelle, transferencia…):
// nombre, datos que ve el cliente y comisión opcional.
// El pago con tarjeta (Stripe) no se administra desde aquí; su estado
// se conserva tal como esté guardado en la base de datos.
function PaymentSettings() {
  const { payments, updatePayments } = useStoreConfig()
  const { showToast } = useToast()

  const [methods, setMethods] = useState(payments.methods)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setMethods(payments.methods)
  }, [payments])

  function setMethod(index, field, value) {
    setMethods((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)))
  }

  function addMethod() {
    if (methods.length >= 10) return
    setMethods((prev) => [...prev, { name: '', details: '', feePercent: 0 }])
  }

  function removeMethod(index) {
    setMethods((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const ok = await updatePayments({
      // Se conserva el valor guardado: ya no se edita desde el panel
      cardEnabled: payments.cardEnabled,
      manualEnabled: methods.length > 0,
      methods: methods.map((m) => ({ ...m, feePercent: Number(m.feePercent) || 0 })),
    })
    setSaving(false)
    if (ok) showToast('Métodos de pago actualizados.', 'success')
  }

  return (
    <div className="payment-settings-page">
      <h1>Métodos de pago</h1>
      <p className="payment-settings-intro">
        Configura cómo pueden pagarte tus clientes. Los métodos manuales (Zelle,
        transferencia) se muestran al cliente al confirmar su pedido, junto con el monto
        exacto y tu número de WhatsApp para enviar el comprobante.
      </p>

      <form onSubmit={handleSubmit}>
        <section className="payment-settings-section">
          <h2><FaMoneyCheckAlt /> Pagos manuales (Zelle / transferencia)</h2>
          <p className="payment-settings-hint">
            En "Datos" escribe lo que el cliente necesita para pagarte, por ejemplo el
            correo o teléfono de tu Zelle y el nombre del titular.
          </p>

          {methods.map((m, i) => (
            <div className="payment-method-row" key={i}>
              <div className="payment-method-fields">
                <label>Nombre del método</label>
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => setMethod(i, 'name', e.target.value)}
                  placeholder="Ej. Zelle"
                  maxLength={50}
                  required
                />
                <label>Datos (lo que ve el cliente)</label>
                <textarea
                  value={m.details}
                  onChange={(e) => setMethod(i, 'details', e.target.value)}
                  placeholder={'Ej.\nCorreo: pagos@tutienda.com\nTitular: Pipo\'s Gifts Corp'}
                  maxLength={500}
                  rows={3}
                />
                <label>Comisión (%) — 0 = sin comisión</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="50"
                  value={m.feePercent ?? 0}
                  onChange={(e) => setMethod(i, 'feePercent', e.target.value)}
                  placeholder="Ej. 4"
                />
              </div>
              <button
                type="button"
                className="icon-btn delete"
                title="Quitar método"
                onClick={() => removeMethod(i)}
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}

          {methods.length < 10 && (
            <button type="button" className="add-method-btn" onClick={addMethod}>
              <FaPlus /> Añadir método
            </button>
          )}
          {methods.length === 0 && (
            <p className="payment-settings-warning">
              Sin métodos de pago, tus clientes no podrán completar una compra.
            </p>
          )}
        </section>

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}

export default PaymentSettings
