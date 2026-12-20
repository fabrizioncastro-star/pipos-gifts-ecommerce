import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../utils/api'
import { useToast } from './ToastContext'
import defaultStore from '../data/store'

const StoreConfigContext = createContext(null)

const DEFAULT_PAYMENTS = { cardEnabled: false, manualEnabled: true, methods: [] }

export function StoreConfigProvider({ children }) {
  // Los valores por defecto se muestran solo mientras carga el API.
  const [store, setStore] = useState(defaultStore)
  const [payments, setPayments] = useState(DEFAULT_PAYMENTS)
  const { showToast } = useToast()

  useEffect(() => {
    api('configuracion.php')
      .then((d) => {
        if (d?.store) setStore(d.store)
        if (d?.payments) setPayments(d.payments)
      })
      .catch(() => {})
  }, [])

  async function updateStore(newData) {
    const merged = { ...store, ...newData, mapQuery: newData.address || store.address }
    try {
      await api('configuracion.php', { method: 'PUT', body: { store: merged } })
      setStore(merged)
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  async function updatePayments(newData) {
    const merged = { ...payments, ...newData }
    try {
      await api('configuracion.php', { method: 'PUT', body: { payments: merged } })
      setPayments(merged)
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  return (
    <StoreConfigContext.Provider value={{ store, updateStore, payments, updatePayments }}>
      {children}
    </StoreConfigContext.Provider>
  )
}

export function useStoreConfig() {
  return useContext(StoreConfigContext)
}
