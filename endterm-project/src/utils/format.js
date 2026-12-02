// Форматирование для показа в интерфейсе
export function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString() : '—'
}

export function formatMoney(value) {
  return `${value.toLocaleString()} ₸`
}
