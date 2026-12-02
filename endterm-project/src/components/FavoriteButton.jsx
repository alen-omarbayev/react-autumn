import useFavorites from '../hooks/useFavorites.js'

// Кнопка ★ "в избранное". Работает и для гостя (временно), и для вошедшего (по uid).
function FavoriteButton({ book, small = false }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(book.id)

  function handleClick(e) {
    e.preventDefault() // кнопка внутри ссылки-карточки - не переходим по ссылке
    toggleFavorite(book)
  }

  return (
    <button
      className={`favorite-button ${active ? 'active' : ''} ${small ? 'small' : ''}`}
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      title={active ? 'Remove from favorites' : 'Add to favorites'}
    >
      {active ? '★' : '☆'}
      {!small && (active ? ' In favorites' : ' Add to favorites')}
    </button>
  )
}

export default FavoriteButton
