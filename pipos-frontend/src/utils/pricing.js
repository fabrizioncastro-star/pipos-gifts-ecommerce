// Helpers de precio e imagen usados en toda la tienda.

// Precio efectivo: si el producto tiene descuento activo, se aplica el
// porcentaje sobre el precio base. El backend (PHP) deberá recalcular
// esto mismo en el servidor — nunca confiar en el precio del cliente.
export function effectivePrice(product) {
  const pct = Number(product.discountPercent) || 0
  if (pct > 0 && pct < 100) {
    return Math.round(product.price * (1 - pct / 100) * 100) / 100
  }
  return product.price
}

export function hasDiscount(product) {
  const pct = Number(product.discountPercent) || 0
  return pct > 0 && pct < 100
}

// Imagen principal: soporta el formato nuevo (images: []) y el
// antiguo (image: string) para no romper productos ya guardados.
export function productImage(product) {
  if (product.images && product.images.length > 0) return product.images[0]
  return product.image || ''
}

export function productImages(product) {
  if (product.images && product.images.length > 0) return product.images
  return product.image ? [product.image] : []
}

// ¿Requiere que el cliente pase por la página de detalle antes de
// comprarlo? (extras pagados, opciones a elegir o dedicatoria)
export function requiresDetail(product) {
  return Boolean(
    product.hasExtras ||
    (product.options && product.options.length > 0) ||
    product.dedicationMaxWords
  )
}
