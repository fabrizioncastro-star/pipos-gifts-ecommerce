import { useState } from 'react'
import { FaPlus, FaTrashAlt, FaTag, FaEdit } from 'react-icons/fa'
import { useCategories } from '../context/CategoriesContext'
import { useProducts } from '../context/ProductsContext'
import { useToast } from '../context/ToastContext'
import ConfirmModal from '../components/ConfirmModal'
import CategoryModal from './CategoryModal'
import './CategoryList.css'

function CategoryList() {
  const { categories, deleteCategory, renameCategory } = useCategories()
  const { products, reload: reloadProducts } = useProducts()
  const { showToast } = useToast()
  const [activeModalCategory, setActiveModalCategory] = useState(undefined) // undefined = cerrado, null = crear nueva, objeto = editar existente
  const [pendingDelete, setPendingDelete] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [savingName, setSavingName] = useState(false)

  function startEdit(e, cat) {
    e.stopPropagation()
    setEditingId(cat.id)
    setEditName(cat.name)
  }

  async function handleSaveName(e, cat) {
    e.preventDefault()
    e.stopPropagation()
    if (!editName.trim()) return
    setSavingName(true)
    const updated = await renameCategory(cat.id, editName.trim())
    setSavingName(false)
    if (!updated) return
    setEditingId(null)
    showToast('Categoría renombrada.', 'success')
  }

  async function confirmDelete() {
    const ok = await deleteCategory(pendingDelete.id)
    if (ok) {
      showToast(`Categoría "${pendingDelete.name}" eliminada.`, 'success')
      // El servidor deja esos productos "sin categoría": refrescamos la lista
      reloadProducts()
    }
    setPendingDelete(null)
  }

  return (
    <div className="category-list-page">
      <div className="page-header">
        <h1>Categorías</h1>
        <button className="btn-primary" onClick={() => setActiveModalCategory(null)}>
          <FaPlus /> Crear categoría
        </button>
      </div>
      <p className="category-intro">
        Agrupa tus productos por categoría. Cada producto puede pertenecer a una sola categoría.
      </p>

      <div className="category-cards">
        {categories.map((cat) => {
          const productsInCategory = products.filter((p) => p.categoryId === cat.id)
          return (
            <div
              className="category-card"
              key={cat.id}
              onClick={() => editingId !== cat.id && setActiveModalCategory(cat)}
            >
              {editingId === cat.id ? (
                <form
                  className="category-inline-rename-form"
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={(e) => handleSaveName(e, cat)}
                >
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                    required
                  />
                  <button type="submit" className="btn-primary" disabled={savingName}>
                    {savingName ? '…' : 'Guardar'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={(e) => { e.stopPropagation(); setEditingId(null) }}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <span className="category-name"><FaTag /> {cat.name}</span>
                  <span className="category-count">{productsInCategory.length} producto(s)</span>
                  <button
                    className="icon-btn edit"
                    title="Editar nombre"
                    onClick={(e) => startEdit(e, cat)}
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="icon-btn delete"
                    title="Eliminar categoría"
                    onClick={(e) => { e.stopPropagation(); setPendingDelete(cat) }}
                  >
                    <FaTrashAlt />
                  </button>
                </>
              )}
            </div>
          )
        })}
        {categories.length === 0 && <p className="category-empty">Todavía no hay categorías. Crea la primera arriba.</p>}
      </div>

      {activeModalCategory !== undefined && (
        <CategoryModal
          category={activeModalCategory}
          onClose={() => setActiveModalCategory(undefined)}
        />
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Eliminar categoría"
        message={`¿Eliminar "${pendingDelete?.name}"? Los productos no se borran, solo quedan sin categoría.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

export default CategoryList
