// Convierte el teléfono guardado (con o sin "+1") al formato que espera
// wa.me: solo dígitos, siempre con código de país. Si el número guardado
// no trae código de país (10 dígitos, formato EE.UU.), se le antepone 1.
export function toWhatsappNumber(phone) {
  const digits = (phone || '').replace(/\D/g, '')
  if (digits.length === 10) return '1' + digits
  return digits
}
