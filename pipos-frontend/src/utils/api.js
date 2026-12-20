// Cliente del API PHP. Mismo origen (/api), sesión por cookie.
const BASE = '/api'

export async function api(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`${BASE}/${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('No hay conexión con el servidor.')
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    // respuesta sin JSON
  }

  if (!res.ok) {
    throw new Error(data?.error || `Error del servidor (${res.status}).`)
  }
  return data
}
