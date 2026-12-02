// Сообщение об успехе или ошибке действия (сохранено / удалено / ошибка)
// type: 'success' | 'error'
function Notice({ type = 'success', text, onClose }) {
  if (!text) return null
  return (
    <div className={`notice ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{text}</span>
      {onClose && (
        <button className="notice-close" onClick={onClose} aria-label="Close message">
          ✕
        </button>
      )}
    </div>
  )
}

export default Notice
