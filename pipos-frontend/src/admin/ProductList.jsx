import { useState } from 'react'
import { FaPlus, FaEdit, FaTrashAlt, FaSearch } from 'react-icons/fa'
import { useProducts } from '../context/ProductsContext'
import { useCategories } from '../context/CategoriesContext'
import { formatUSD } from '../context/LanguageContext'
import { productImage, effectivePrice, hasDiscount } from '../utils/pricing'
import { useToast } from '../context/ToastContext'
import ConfirmModal from '../components/ConfirmModal'
import ProductFormModal from './ProductFormModal'
import './ProductList.css'

function ProductList() {
  const { products, deleteProduct } = useProducts()
  const { categories } = useCategories()
  const { showToast } = useToast()

  function categoryName(categoryId) {
    return categories.find((c) => c.id === categoryId)?.name || '—'
  }

  const [search, setSearch] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [activeModalProductId, setActiveModalProductId] = useState(undefined) // undefined = cerrado, null = nuevo, id = editar

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  async function confirmDelete() {
    const ok = await deleteProduct(pendingDelete.id)
    if (ok) showToast(`"${pendingDelete.name}" eliminado.`, 'success')
    setPendingDelete(null)
  }

  return (
    <div className="product-list-page">
      <div className="page-header">
        <h1>Productos</h1>
        <button className="btn-primary" onClick={() => setActiveModalProductId(null)}>
          <FaPlus /> Agregar producto
        </button>
      </div>

      <div className="search-bar">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder="Buscar producto por nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Foto</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr key={p.id}>
              <td>
                <img src={productImage(p)} alt={p.name} className="table-thumb" />
              </td>
              <td>
                {p.name}
                {p.isCombo && <span className="combo-badge">Combo</span>}
              </td>
              <td>{categoryName(p.categoryId)}</td>
              <td>
                {hasDiscount(p) ? (
                  <>
                    <s style={{ color: '#aaa', marginRight: 6 }}>{formatUSD(p.price)}</s>
                    {formatUSD(effectivePrice(p))}
                    <span className="combo-badge">-{p.discountPercent}%</span>
                  </>
                ) : (
                  formatUSD(p.price)
                )}
              </td>
              <td className="actions-cell">
                <button
                  className="icon-btn edit"
                  title="Editar"
                  onClick={() => setActiveModalProductId(p.id)}
                >
                  <FaEdit />
                </button>
                <button
                  className="icon-btn delete"
                  title="Eliminar"
                  onClick={() => setPendingDelete(p)}
                >
                  <FaTrashAlt />
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={5} className="empty-row">
                No se encontraron productos.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {activeModalProductId !== undefined && (
        <ProductFormModal
          productId={activeModalProductId}
          onClose={() => setActiveModalProductId(undefined)}
        />
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Eliminar producto"
        message={`¿Eliminar "${pendingDelete?.name}"? Esta acción no se puede deshacer.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

export default ProductList
