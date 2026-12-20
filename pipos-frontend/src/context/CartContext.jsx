import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

function extrasTotal(item) {
  return (item.selectedExtras || []).reduce((sum, e) => sum + e.price * e.qty, 0)
}

// Precio de una línea del carrito: el producto × su cantidad, más el
// costo de los extras elegidos (los extras no se multiplican por la
// cantidad del producto, son un cargo fijo por esa línea).
export function lineTotal(item) {
  return item.price * item.qty + extrasTotal(item)
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  // selectedExtras: [{ id, name, price, qty }]
  // selectedOptions: [{ name, choice }]  (sin costo)
  // dedication: texto de la dedicatoria (o '')
  // Un producto "simple" se fusiona con su línea existente; si lleva
  // extras, opciones o dedicatoria, cada combinación es una línea nueva.
  function addToCart(product, qty = 1, selectedExtras = [], selectedOptions = [], dedication = '') {
    const personalizado =
      selectedExtras.length > 0 || selectedOptions.length > 0 || dedication.trim() !== ''

    if (!personalizado) {
      setItems((prev) => {
        const existing = prev.find(
          (i) =>
            i.id === product.id &&
            (!i.selectedExtras || i.selectedExtras.length === 0) &&
            (!i.selectedOptions || i.selectedOptions.length === 0) &&
            !i.dedication
        )
        if (existing) {
          return prev.map((i) =>
            i.cartItemId === existing.cartItemId ? { ...i, qty: i.qty + qty } : i
          )
        }
        return [
          ...prev,
          { ...product, qty, selectedExtras: [], selectedOptions: [], dedication: '', cartItemId: `${product.id}` },
        ]
      })
    } else {
      const cartItemId = `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setItems((prev) => [
        ...prev,
        { ...product, qty, selectedExtras, selectedOptions, dedication: dedication.trim(), cartItemId },
      ])
    }
  }

  function removeFromCart(cartItemId) {
    setItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId))
  }

  function updateQty(cartItemId, qty) {
    setItems((prev) =>
      prev.map((i) => (i.cartItemId === cartItemId ? { ...i, qty: Math.max(1, qty) } : i))
    )
  }

  function clearCart() {
    setItems([])
  }

  const total = items.reduce((sum, i) => sum + lineTotal(i), 0)
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQty, clearCart, total, count }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
