import { useState } from 'react'
import { FaUpload, FaPlus, FaTimes, FaTrashAlt, FaImage, FaPercent } from 'react-icons/fa'
import { useProducts } from '../context/ProductsContext'
import { useCategories } from '../context/CategoriesContext'
import { useToast } from '../context/ToastContext'
import { resizeImage } from '../utils/imageResize'
import ConfirmModal from '../components/ConfirmModal'
import './ProductFormModal.css'

// Popup grande para crear o editar un producto.
// Los extras ahora pertenecen a CADA producto (nombre, precio e imagen
// opcional), ya no son un catálogo compartido entre productos.
function ProductFormModal({ productId, defaultCategoryId, onClose, onSaved }) {
  const { products, addProduct, updateProduct } = useProducts()
  const { categories } = useCategories()
  const { showToast } = useToast()

  const isEditing = Boolean(productId)
  const existing = isEditing ? products.find((p) => p.id === productId) : null

  const [name, setName] = useState(existing?.name || '')
  const [price, setPrice] = useState(existing?.price ?? '')
  const [images, setImages] = useState(() => {
    if (existing?.images?.length) return existing.images
    return existing?.image ? [existing.image] : []
  })
  const [description, setDescription] = useState(existing?.description || '')
  const [isCombo, setIsCombo] = useState(existing?.isCombo || false)
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? defaultCategoryId ?? '')

  const [hasDiscount, setHasDiscount] = useState(Boolean(existing?.discountPercent))
  const [discountPercent, setDiscountPercent] = useState(existing?.discountPercent ?? '')

  const [hasExtras, setHasExtras] = useState(existing?.hasExtras || false)
  const [extras, setExtras] = useState(existing?.extras || [])
  const [newExtraName, setNewExtraName] = useState('')
  const [newExtraPrice, setNewExtraPrice] = useState('')
  const [newExtraImages, setNewExtraImages] = useState([])
  const [pendingDeleteExtra, setPendingDeleteExtra] = useState(null)

  // Opciones sin costo (ej. Color, Diseño) — el cliente elige una por grupo
  const [hasOptions, setHasOptions] = useState((existing?.options || []).length > 0)
  const [options, setOptions] = useState(existing?.options || [])
  const [newOptionName, setNewOptionName] = useState('')
  const [newOptionChoices, setNewOptionChoices] = useState('')

  // Dedicatoria escrita por el cliente, con límite de palabras
  const [allowDedication, setAllowDedication] = useState(Boolean(existing?.dedicationMaxWords))
  const [dedicationMax, setDedicationMax] = useState(existing?.dedicationMaxWords ?? 50)

  const [imageLoading, setImageLoading] = useState(false)
  const [extraImageLoading, setExtraImageLoading] = useState(false)

  async function processFiles(fileList) {
    const files = [...fileList]
    const results = []
    for (const file of files) {
      results.push(await resizeImage(file, { maxWidth: 900, quality: 0.75 }))
    }
    return results
  }

  async function handleProductImages(e) {
    if (!e.target.files?.length) return
    setImageLoading(true)
    try {
      const resized = await processFiles(e.target.files)
      setImages((prev) => [...prev, ...resized])
    } catch (err) {
      showToast(err.message || 'No se pudo procesar una de las imágenes.', 'error')
    } finally {
      setImageLoading(false)
      e.target.value = ''
    }
  }

  async function handleExtraImages(e) {
    if (!e.target.files?.length) return
    setExtraImageLoading(true)
    try {
      const resized = await processFiles(e.target.files)
      setNewExtraImages((prev) => [...prev, ...resized])
    } catch (err) {
      showToast(err.message || 'No se pudo procesar la imagen del extra.', 'error')
    } finally {
      setExtraImageLoading(false)
      e.target.value = ''
    }
  }

  function removeImage(index) {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  function handleAddExtra() {
    if (!newExtraName.trim() || newExtraPrice === '') return
    const nextId = extras.length ? Math.max(...extras.map((x) => x.id)) + 1 : 1
    setExtras((prev) => [
      ...prev,
      { id: nextId, name: newExtraName.trim(), price: Number(newExtraPrice), images: newExtraImages },
    ])
    setNewExtraName('')
    setNewExtraPrice('')
    setNewExtraImages([])
  }

  function confirmDeleteExtra() {
    setExtras((prev) => prev.filter((x) => x.id !== pendingDeleteExtra.id))
    setPendingDeleteExtra(null)
  }

  function handleAddOption() {
    const name = newOptionName.trim()
    // Los valores se escriben separados por comas: "Rojo, Rosado, Blanco"
    const choices = newOptionChoices
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c !== '')
    if (!name || choices.length === 0) return
    setOptions((prev) => [...prev, { name, choices }])
    setNewOptionName('')
    setNewOptionChoices('')
  }

  function removeOption(index) {
    setOptions((prev) => prev.filter((_, i) => i !== index))
  }

  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (images.length === 0) {
      showToast('Agrega al menos una imagen del producto.', 'error')
      return
    }

    const pct = Number(discountPercent)
    const data = {
      name,
      price: Number(price),
      images,
      description,
      isCombo,
      categoryId: categoryId === '' ? null : Number(categoryId),
      discountPercent: hasDiscount && pct > 0 && pct < 100 ? pct : null,
      hasExtras: hasExtras && extras.length > 0,
      extras: hasExtras ? extras : [],
      options: hasOptions ? options : [],
      dedicationMaxWords: allowDedication ? Number(dedicationMax) || 50 : null,
    }

    setSaving(true)
    const resultado = isEditing
      ? await updateProduct(existing.id, data)
      : await addProduct(data)
    setSaving(false)

    if (!resultado) return // el contexto ya mostró el error

    showToast(isEditing ? 'Producto actualizado.' : 'Producto agregado.', 'success')
    onSaved?.(resultado.id)
    onClose()
  }

  const previewPrice =
    hasDiscount && Number(discountPercent) > 0 && Number(discountPercent) < 100 && price !== ''
      ? (Number(price) * (1 - Number(discountPercent) / 100)).toFixed(2)
      : null

  return (
    <>
      <div className="product-modal-overlay" onClick={onClose}>
        <div className="product-modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="product-modal-header">
            <h3>{isEditing ? 'Editar producto' : 'Agregar producto'}</h3>
            <button className="product-modal-close" onClick={onClose} aria-label="Cerrar">
              <FaTimes />
            </button>
          </div>

          <form className="product-form" onSubmit={handleSubmit}>
            <label className="combo-toggle">
              <input
                type="checkbox"
                checked={isCombo}
                onChange={(e) => setIsCombo(e.target.checked)}
              />
              <span>Es un combo / promoción (se muestra grande en el inicio)</span>
            </label>

            <label>{isCombo ? 'Nombre del combo' : 'Nombre del producto'}</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

            <label>Precio (USD)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            <label className="combo-toggle discount-toggle">
              <input
                type="checkbox"
                checked={hasDiscount}
                onChange={(e) => setHasDiscount(e.target.checked)}
              />
              <span><FaPercent /> Este producto tiene descuento</span>
            </label>

            {hasDiscount && (
              <div className="discount-box">
                <label>Porcentaje de descuento (%)</label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  placeholder="Ej. 20"
                  required
                />
                {previewPrice && (
                  <p className="discount-preview">
                    El cliente verá: <s>${Number(price).toFixed(2)}</s>{' '}
                    <strong>${previewPrice}</strong>
                  </p>
                )}
              </div>
            )}

            <label>Categoría</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Sin categoría</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <label>Fotos del producto (puedes subir varias)</label>
            <label className="upload-box" htmlFor="image-upload-modal">
              <FaUpload />
              {imageLoading ? 'Procesando imágenes…' : 'Subir imágenes desde tu equipo'}
            </label>
            <input
              id="image-upload-modal"
              type="file"
              accept="image/*,.heic,.heif"
              multiple
              onChange={handleProductImages}
              className="upload-input"
            />

            {images.length > 0 && (
              <div className="images-strip">
                {images.map((img, i) => (
                  <div className="images-strip-item" key={i}>
                    <img src={img} alt={`Foto ${i + 1}`} />
                    {i === 0 && <span className="images-main-badge">Principal</span>}
                    <button type="button" className="images-remove" onClick={() => removeImage(i)} aria-label="Quitar imagen">
                      <FaTimes />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label>Descripción</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />

            <label className="combo-toggle">
              <input
                type="checkbox"
                checked={hasExtras}
                onChange={(e) => setHasExtras(e.target.checked)}
              />
              <span>El producto tiene extras (ej. extra rosas, chocolates, globo)</span>
            </label>

            {hasExtras && (
              <div className="extras-box">
                <p className="extras-box-title">Extras de este producto</p>

                <div className="extras-list">
                  {extras.map((extra) => (
                    <div key={extra.id} className="extra-item-row">
                      {extra.images?.length > 0 ? (
                        <img className="extra-thumb" src={extra.images[0]} alt={extra.name} />
                      ) : (
                        <span className="extra-thumb placeholder"><FaImage /></span>
                      )}
                      <span className="extra-item-name">
                        {extra.name} <strong>(+${Number(extra.price).toFixed(2)})</strong>
                      </span>
                      <button
                        type="button"
                        className="extra-delete-btn"
                        title="Eliminar extra"
                        onClick={() => setPendingDeleteExtra(extra)}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  ))}
                  {extras.length === 0 && (
                    <p className="extras-empty">Todavía no agregas extras a este producto.</p>
                  )}
                </div>

                <div className="extras-divider" />

                <p className="extras-label">Agregar un extra:</p>
                <div className="extras-new-row">
                  <input
                    type="text"
                    placeholder="Nombre (ej. Extra rosas)"
                    value={newExtraName}
                    onChange={(e) => setNewExtraName(e.target.value)}
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Precio"
                    value={newExtraPrice}
                    onChange={(e) => setNewExtraPrice(e.target.value)}
                  />
                </div>

                <label className="upload-box small" htmlFor="extra-image-upload">
                  <FaUpload />
                  {extraImageLoading
                    ? 'Procesando…'
                    : newExtraImages.length > 0
                      ? `${newExtraImages.length} imagen(es) lista(s) — puedes agregar más`
                      : 'Imagen del extra (opcional, una o varias)'}
                </label>
                <input
                  id="extra-image-upload"
                  type="file"
                  accept="image/*,.heic,.heif"
                  multiple
                  onChange={handleExtraImages}
                  className="upload-input"
                />

                {newExtraImages.length > 0 && (
                  <div className="images-strip">
                    {newExtraImages.map((img, i) => (
                      <div className="images-strip-item" key={i}>
                        <img src={img} alt={`Extra ${i + 1}`} />
                        <button
                          type="button"
                          className="images-remove"
                          onClick={() => setNewExtraImages((prev) => prev.filter((_, j) => j !== i))}
                          aria-label="Quitar imagen"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button type="button" className="extras-add-full-btn" onClick={handleAddExtra}>
                  <FaPlus /> Agregar extra al producto
                </button>
              </div>
            )}

            <label className="combo-toggle">
              <input
                type="checkbox"
                checked={hasOptions}
                onChange={(e) => setHasOptions(e.target.checked)}
              />
              <span>El producto tiene opciones sin costo (ej. color, diseño)</span>
            </label>

            {hasOptions && (
              <div className="extras-box">
                <p className="extras-box-title">Opciones de este producto</p>

                <div className="extras-list">
                  {options.map((op, i) => (
                    <div key={i} className="extra-item-row">
                      <span className="extra-item-name">
                        <strong>{op.name}:</strong> {op.choices.join(', ')}
                      </span>
                      <button
                        type="button"
                        className="extra-delete-btn"
                        title="Eliminar opción"
                        onClick={() => removeOption(i)}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  ))}
                  {options.length === 0 && (
                    <p className="extras-empty">Todavía no agregas opciones.</p>
                  )}
                </div>

                <div className="extras-divider" />

                <p className="extras-label">
                  Agregar una opción — escribe los valores separados por comas:
                </p>
                <div className="extras-new-row options-new-row">
                  <input
                    type="text"
                    placeholder="Nombre (ej. Color)"
                    value={newOptionName}
                    onChange={(e) => setNewOptionName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Valores (ej. Rojo, Rosado, Blanco)"
                    value={newOptionChoices}
                    onChange={(e) => setNewOptionChoices(e.target.value)}
                  />
                </div>
                <button type="button" className="extras-add-full-btn" onClick={handleAddOption}>
                  <FaPlus /> Agregar opción
                </button>
              </div>
            )}

            <label className="combo-toggle">
              <input
                type="checkbox"
                checked={allowDedication}
                onChange={(e) => setAllowDedication(e.target.checked)}
              />
              <span>Permitir dedicatoria escrita por el cliente</span>
            </label>

            {allowDedication && (
              <div className="extras-box">
                <p className="extras-box-title">Dedicatoria</p>
                <p className="extras-label">
                  El cliente podrá escribir un mensaje de hasta este número de palabras:
                </p>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={dedicationMax}
                  onChange={(e) => setDedicationMax(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary" disabled={imageLoading || extraImageLoading || saving}>
                {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Agregar producto'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingDeleteExtra)}
        title="Eliminar extra"
        message={`¿Eliminar "${pendingDeleteExtra?.name}" de este producto?`}
        onConfirm={confirmDeleteExtra}
        onCancel={() => setPendingDeleteExtra(null)}
      />
    </>
  )
}

export default ProductFormModal
