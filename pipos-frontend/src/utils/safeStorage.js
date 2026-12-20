// Guarda en localStorage sin tumbar la app si se llena el espacio
// disponible (por ejemplo, por fotos de producto pesadas).
export function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch (err) {
    console.error(`No se pudo guardar "${key}" en localStorage:`, err)
    return false
  }
}
