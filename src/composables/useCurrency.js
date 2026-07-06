// Formato de moneda reutilizable (USD, típico en Ecuador).
const formatter = new Intl.NumberFormat('es-EC', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

export function formatMoney(value) {
  const n = Number(value) || 0
  return formatter.format(n)
}

export function useCurrency() {
  return { formatMoney }
}
