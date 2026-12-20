import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../utils/api'
import { useToast } from './ToastContext'

const ShippingConfigContext = createContext(null)

const DEFAULT_CONFIG = { baseRate: 10, perMileRate: 5, taxPercent: 0 }

export function ShippingConfigProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const { showToast } = useToast()

  useEffect(() => {
    api('configuracion.php')
      .then((d) => {
        if (d?.shipping) setConfig(d.shipping)
      })
      .catch(() => {
        // sin conexión: se usan los valores por defecto hasta recargar
      })
  }, [])

  async function updateConfig(newConfig) {
    try {
      await api('configuracion.php', { method: 'PUT', body: { shipping: newConfig } })
      setConfig(newConfig)
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  // Fórmula acordada (el servidor la vuelve a aplicar al crear el pedido):
  // el envío es el mayor entre la tarifa base y millas × costo por milla.
  function calculateShippingCost(miles) {
    return Math.max(config.baseRate, miles * config.perMileRate)
  }

  // El tax fijo (%) se aplica sobre subtotal + envío. El servidor
  // recalcula esto mismo al crear el pedido; esto es solo para mostrar
  // una vista previa al cliente antes de pagar.
  function calculateTax(subtotal, shippingCost) {
    const pct = config.taxPercent || 0
    return Math.round((subtotal + shippingCost) * (pct / 100) * 100) / 100
  }

  return (
    <ShippingConfigContext.Provider value={{ config, updateConfig, calculateShippingCost, calculateTax }}>
      {children}
    </ShippingConfigContext.Provider>
  )
}

export function useShippingConfig() {
  return useContext(ShippingConfigContext)
}
