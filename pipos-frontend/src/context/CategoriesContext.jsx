import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../utils/api'
import { useToast } from './ToastContext'

const CategoriesContext = createContext(null)

export function CategoriesProvider({ children }) {
  const [categories, setCategories] = useState([])
  const { showToast } = useToast()

  const reload = useCallback(async () => {
    try {
      setCategories(await api('categorias.php'))
    } catch (err) {
      showToast(err.message, 'error')
    }
  }, [showToast])

  useEffect(() => {
    reload()
  }, [reload])

  async function addCategory(name) {
    try {
      const cat = await api('categorias.php', { method: 'POST', body: { name } })
      setCategories((prev) => [...prev, cat])
      return cat
    } catch (err) {
      showToast(err.message, 'error')
      return null
    }
  }

  async function renameCategory(id, name) {
    try {
      const cat = await api(`categorias.php?id=${id}`, { method: 'PUT', body: { name } })
      setCategories((prev) => prev.map((c) => (c.id === id ? cat : c)))
      return cat
    } catch (err) {
      showToast(err.message, 'error')
      return null
    }
  }

  async function deleteCategory(id) {
    try {
      await api(`categorias.php?id=${id}`, { method: 'DELETE' })
      setCategories((prev) => prev.filter((c) => c.id !== id))
      return true
    } catch (err) {
      showToast(err.message, 'error')
      return false
    }
  }

  return (
    <CategoriesContext.Provider value={{ categories, reload, addCategory, renameCategory, deleteCategory }}>
      {children}
    </CategoriesContext.Provider>
  )
}

export function useCategories() {
  return useContext(CategoriesContext)
}
