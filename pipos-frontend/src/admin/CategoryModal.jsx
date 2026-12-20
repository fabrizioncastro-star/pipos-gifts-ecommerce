import { useState } from 'react'
import { FaPlus, FaTimes, FaPen } from 'react-icons/fa'
import { useCategories } from '../context/CategoriesContext'
import { useProducts } from '../context/ProductsContext'
import { useToast } from '../context/ToastContext'
import ProductPickerGrid from './ProductPickerGrid'
import ProductFormModal from './ProductFormModal'
import './CategoryModal.css'

// Si se pasa "category", el popup abre directo en el paso de gestionar
// productos (para editar una categoría existente). Si no, empieza
// pidiendo el nombre y, al crear, pasa al mismo paso de productos.
function CategoryModal({ category, onClose }) {
  const { addCategory, renameCategory } = useCategories()
  const { products, updateProduct } = useProducts()
  const { showToast } = useToast()

  const [step, setStep] = useState(category ? 'manage' : 'name')
  const [activeCategory, setActiveCategory] = useState(category || null)
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)

  const [editingName, setEditingName] = useState(false)
  const [editName, setEditName] = useState('')
  const [savingName, setSavingName] = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    const created = await addCategory(name.trim())
    setCreating(false)
    if (!created) return // el contexto ya mostró el error
    setActiveCategory(created)
    setStep('manage')
    showToast('Categoría creada.', 'success')
  }

  function startEditName() {
    setEditName(activeCategory.name)
    setEditingName(true)
  }

  async function handleSaveName(e) {
    e.preventDefault()
    if (!editName.trim()) return
    setSavingName(true)
    const updated = await renameCategory(activeCategory.id, editName.trim())
    setSavingName(false)
    if (!updated) return
    setActiveCategory(updated)
    setEditingName(false)
    showToast('Categoría renombrada.', 'success')
  }

  // Un producto pertenece a una sola categoría a la vez: la lista de
  // "disponibles para añadir" solo incluye los que no tienen ninguna.
  const productsInCategory = activeCategory
    ? products.filter((p) => p.categoryId === activeCategory.id)
    : []
  const productsAvailable = products.filter((p) => !p.categoryId)

  function toggleProduct(product) {
    const isInCategory = product.categoryId === activeCategory.id
    updateProduct(product.id, { categoryId: isInCategory ? null : activeCategory.id })
  }

  return (
    <>
      <div className="category-modal-overlay" onClick={onClose}>
        <div className="category-modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="category-modal-header">
            {step === 'manage' && editingName ? (
              <form className="category-modal-rename-form" onSubmit={handleSaveName}>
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
                <button type="button" className="btn-secondary" onClick={() => setEditingName(false)}>
                  Cancelar
                </button>
              </form>
            ) : (
              <h3>
                {step === 'name' ? 'Nueva categoría' : `Categoría: ${activeCategory.name}`}
                {step === 'manage' && (
                  <button
                    type="button"
                    className="category-modal-edit-name-btn"
                    onClick={startEditName}
                    title="Renombrar categoría"
                    aria-label="Renombrar categoría"
                  >
                    <FaPen />
                  </button>
                )}
              </h3>
            )}
            <button className="category-modal-close" onClick={onClose} aria-label="Cerrar">
              <FaTimes />
            </button>
          </div>

          {step === 'name' && (
            <form onSubmit={handleCreate}>
              <label>Nombre de la categoría</label>
              <input
                type="text"
                placeholder="Ej. Ramos, Combos, Globos"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
              <div className="category-modal-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? 'Creando…' : 'Crear categoría'}
                </button>
              </div>
            </form>
          )}

          {step === 'manage' && (
            <div>
              <p className="category-modal-label">
                Productos en esta categoría (toca uno para quitarlo):
              </p>
              {productsInCategory.length > 0 ? (
                <ProductPickerGrid
                  products={productsInCategory}
                  isSelected={() => true}
                  onToggle={toggleProduct}
                />
              ) : (
                <p className="category-modal-empty">Todavía no hay productos en esta categoría.</p>
              )}

              <div className="category-modal-divider" />

              <p className="category-modal-label">
                Productos disponibles (sin categoría) — toca uno para añadirlo:
              </p>
              {productsAvailable.length > 0 ? (
                <ProductPickerGrid
                  products={productsAvailable}
                  isSelected={() => false}
                  onToggle={toggleProduct}
                />
              ) : (
                <p className="category-modal-empty">No hay productos sin categoría por ahora.</p>
              )}

              <button
                type="button"
                className="category-modal-new-product-btn"
                onClick={() => setShowProductModal(true)}
              >
                <FaPlus /> Crear un producto nuevo en esta categoría
              </button>

              <div className="category-modal-actions">
                <button type="button" className="btn-primary" onClick={onClose}>
                  Listo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showProductModal && activeCategory && (
        <ProductFormModal
          defaultCategoryId={activeCategory.id}
          onClose={() => setShowProductModal(false)}
        />
      )}
    </>
  )
}

export default CategoryModal
