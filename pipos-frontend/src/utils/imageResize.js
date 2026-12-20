// Convierte y comprime una foto en el navegador antes de subirla.
// Devuelve un data URL JPEG liviano (el servidor solo acepta JPG/PNG/WebP).
//
// Resuelve los dos motivos por los que fallan las fotos de celulares
// modernos (Samsung S25 Ultra, iPhone…):
//  · HEIC/HEIF: el formato "alta eficiencia" que el navegador no sabe
//    leer. Se convierte a JPEG con heic2any, que se descarga solo cuando
//    aparece una foto de esas (import dinámico, no pesa en la carga normal).
//  · Fotos enormes (50/200 MP): decodificarlas completas agota la memoria
//    del navegador. createImageBitmap con resizeWidth las reduce DURANTE
//    la decodificación, sin cargarlas enteras en memoria.

const HEIC_EXT = /\.(heic|heif)$/i

// Umbral a partir del cual una foto se considera "pesada": con ese peso
// siempre es más ancha que maxWidth, así que reducirla al decodificar no
// corre riesgo de ampliar una foto pequeña.
const PESO_GRANDE = 8 * 1024 * 1024

function esHeic(file) {
  const tipo = (file.type || '').toLowerCase()
  return tipo.includes('heic') || tipo.includes('heif') || HEIC_EXT.test(file.name || '')
}

// HEIC → JPEG (solo si hace falta)
async function convertirHeic(file) {
  if (!esHeic(file)) return file
  try {
    const { default: heic2any } = await import('heic2any')
    const salida = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 })
    return Array.isArray(salida) ? salida[0] : salida
  } catch {
    throw new Error(
      `No pudimos convertir la foto "${file.name}" (formato HEIC). ` +
      'En tu celular entra a Cámara → Ajustes → Formatos avanzados y elige JPEG.'
    )
  }
}

function cargarImg(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(
        new Error(
          `No pudimos leer la foto "${file.name}". Puede estar dañada o en un formato ` +
          'que el navegador no reconoce (por ejemplo RAW/DNG de "Expert RAW").'
        )
      )
    }
    img.src = url
  })
}

async function cargarFuente(file, maxWidth) {
  if (typeof createImageBitmap === 'function') {
    if (file.size > PESO_GRANDE) {
      try {
        return await createImageBitmap(file, {
          resizeWidth: maxWidth,
          resizeQuality: 'high',
          imageOrientation: 'from-image',
        })
      } catch {
        // sigue con los caminos de abajo
      }
    }
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // sigue con <img>
    }
  }
  return cargarImg(file)
}

function aJpeg(fuente, file, maxWidth, quality) {
  const ancho = fuente.width || fuente.naturalWidth
  const alto = fuente.height || fuente.naturalHeight
  if (!ancho || !alto) {
    throw new Error(`No pudimos leer el tamaño de la foto "${file.name}".`)
  }

  const escala = Math.min(1, maxWidth / ancho)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(ancho * escala))
  canvas.height = Math.max(1, Math.round(alto * escala))

  const ctx = canvas.getContext('2d')
  ctx.drawImage(fuente, 0, 0, canvas.width, canvas.height)

  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  // Si el navegador no pudo generar el JPEG devuelve "data:," — el
  // servidor lo rechazaría con un error de formato poco claro.
  if (!dataUrl.startsWith('data:image/jpeg;base64,')) {
    throw new Error(
      `No pudimos comprimir la foto "${file.name}". Intenta con una foto de menor resolución.`
    )
  }
  return dataUrl
}

export async function resizeImage(file, { maxWidth = 1000, quality = 0.8 } = {}) {
  const listo = await convertirHeic(file)
  const fuente = await cargarFuente(listo, maxWidth)
  try {
    return aJpeg(fuente, file, maxWidth, quality)
  } finally {
    // Libera la memoria del bitmap (las fotos de 200 MP son enormes)
    if (typeof fuente.close === 'function') fuente.close()
  }
}
