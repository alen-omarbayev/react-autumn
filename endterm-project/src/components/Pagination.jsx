// Пагинация + выбор размера страницы. Сама не знает про URL - вызывает onPageChange / onLimitChange.
const PAGE_SIZES = [6, 12, 24, 48]

function Pagination({ page, totalPages, limit, onPageChange, onLimitChange }) {
  // показываем первую, последнюю и 2 страницы вокруг текущей: 1 … 4 5 [6] 7 8 … 20
  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 2) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <div className="pagination">
      <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        ←
      </button>

      {pages.map((number, index) =>
        number === '…' ? (
          <span key={`dots-${index}`} className="dots">
            …
          </span>
        ) : (
          <button
            key={number}
            className={number === page ? 'primary' : ''}
            onClick={() => onPageChange(number)}
            aria-current={number === page ? 'page' : undefined}
          >
            {number}
          </button>
        ),
      )}

      <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
        →
      </button>

      {onLimitChange && (
        <label className="page-size">
          Per page
          <select value={limit} onChange={(e) => onLimitChange(Number(e.target.value))}>
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}

export default Pagination
