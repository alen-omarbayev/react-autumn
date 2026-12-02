import { Link } from 'react-router'
import FavoriteButton from './FavoriteButton.jsx'

// Карточка книги в списке. Вся карточка - ссылка на /books/:id
function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="card">
      <div className="card-top">
        <span className="card-genre">
          {book.genre} · {book.language}
        </span>
        <FavoriteButton book={book} small />
      </div>
      <h3 className="card-title">{book.title}</h3>
      <p className="card-author">{book.author}</p>
      <div className="card-bottom">
        <span>⭐ {book.rating}</span>
        <span>{book.year}</span>
        <span className={book.available > 0 ? 'badge available' : 'badge borrowed'}>
          {book.available > 0 ? `${book.available}/${book.copies} free` : 'all on loan'}
        </span>
      </div>
    </Link>
  )
}

export default BookCard
