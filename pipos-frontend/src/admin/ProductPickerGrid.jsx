import { FaCheck } from 'react-icons/fa'
import { formatUSD } from '../context/LanguageContext'
import { productImage } from '../utils/pricing'
import './ProductPickerGrid.css'

// Grilla visual de productos (con foto) para añadir/quitar de una categoría.
function ProductPickerGrid({ products, isSelected, onToggle }) {
  if (products.length === 0) {
    return <p className="picker-empty">Todavía no hay productos creados.</p>
  }

  return (
    <div className="picker-grid">
      {products.map((p) => {
        const selected = isSelected(p)
        return (
          <button
            key={p.id}
            type="button"
            className={`picker-card ${selected ? 'selected' : ''}`}
            onClick={() => onToggle(p)}
          >
            <div className="picker-image">
              <img src={productImage(p)} alt={p.name} />
              {selected && (
                <span className="picker-check">
                  <FaCheck />
                </span>
              )}
            </div>
            <p className="picker-name">{p.name}</p>
            <p className="picker-price">{formatUSD(p.price)}</p>
          </button>
        )
      })}
    </div>
  )
}

export default ProductPickerGrid
