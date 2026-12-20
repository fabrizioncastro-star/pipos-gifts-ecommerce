import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../utils/api'
import { useToast } from './ToastContext'

const OrdersContext = createContext(null)

// Los pedidos viven en MySQL. La lista solo la puede ver el admin
// (el API exige sesión), así que se carga bajo demanda desde las
// páginas del panel — no al abrir la tienda.
export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([])
  const { showToast } = useToast()

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await api('pedidos.php'))
    } catch (err) {
      showToast(err.message, 'error')
    }
  }, [showToast])

  // Crea el pedido — el servidor recalcula todos los precios.
  async function addOrder(payload) {
    try {
      return await api('pedidos.php', { method: 'POST', body: payload })
    } catch (err) {
      showToast(err.message, 'error')
      return null
    }
  }

  async function markAsShipped(id) {
    try {
      await api(`pedidos.php?id=${id}&action=enviar`, { method: 'PUT' })
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, estadoPedido: 'Enviado' } : o))
      )
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  // Pago manual verificado por el admin: por_verificar → pagado
  async function confirmPayment(id) {
    try {
      await api(`pedidos.php?id=${id}&action=confirmar_pago`, { method: 'PUT' })
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, estadoPago: 'pagado' } : o))
      )
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  // No se pudo verificar el pago: el pedido desaparece de la lista
  async function rejectPayment(id) {
    try {
      await api(`pedidos.php?id=${id}&action=rechazar_pago`, { method: 'PUT' })
      setOrders((prev) => prev.filter((o) => o.id !== id))
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  return (
    <OrdersContext.Provider
      value={{ orders, loadOrders, addOrder, markAsShipped, confirmPayment, rejectPayment }}
    >
      {children}
    </OrdersContext.Provider>
  )
}

export function useOrders() {
  return useContext(OrdersContext)
}
