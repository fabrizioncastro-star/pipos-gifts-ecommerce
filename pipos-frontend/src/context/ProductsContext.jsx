import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../utils/api'
import { useToast } from './ToastContext'

const ProductsContext = createContext(null)

// Los productos viven en la base de datos (MySQL vía API PHP).
export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loaded, setLoaded] = useState(false)
  const { showToast } = useToast()

  const reload = useCallback(async () => {
    try {
      setProducts(await api('productos.php'))
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setLoaded(true)
    }
  }, [showToast])

  useEffect(() => {
    reload()
  }, [reload])

  async function addProduct(data) {
    try {
      const p = await api('productos.php', { method: 'POST', body: data })
      setProducts((prev) => [...prev, p])
      return p
    } catch (err) {
      showToast(err.message, 'error')
      return null
    }
  }

  async function updateProduct(id, data) {
    try {
      const p = await api(`productos.php?id=${id}`, { method: 'PUT', body: data })
      setProducts((prev) => prev.map((x) => (x.id === id ? p : x)))
      return p
    } catch (err) {
      showToast(err.message, 'error')
      return null
    }
  }

  async function deleteProduct(id) {
    try {
      await api(`productos.php?id=${id}`, { method: 'DELETE' })
      setProducts((prev) => prev.filter((x) => x.id !== id))
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  return (
    <ProductsContext.Provider
      value={{ products, loaded, reload, addProduct, updateProduct, deleteProduct }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  return useContext(ProductsContext)
}
