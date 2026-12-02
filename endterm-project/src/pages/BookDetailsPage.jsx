import { useState } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router'
import { useBook, useBookActions } from '../hooks/useBooks.js'
import { useLoans } from '../hooks/useLoans.js'
import { useAuth } from '../context/AuthContext.jsx'
import BookForm from '../components/BookForm.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import Notice from '../components/Notice.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import IssueLoanForm from '../components/IssueLoanForm.jsx'
import LoansTable from '../components/LoansTable.jsx'

function BookDetailsPage() {
  const { id } = useParams() // строка из адреса /books/:id
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const { book, loading, error, notFound, reload } = useBook(id)
  const { saving, updateBook, deleteBook } = useBookActions()
  // история выдач этой книги видна только сотруднику (вошедшему)
  const loansQuery = useLoans(`?bookId=${id}`, Boolean(user) && /^\d+$/.test(id))

  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState({ type: '', text: '' })

  function goBack() {
    // открыли ссылку напрямую (истории нет) -> на список, иначе шаг назад (фильтры сохранятся)
    if (location.key === 'default') navigate('/books')
    else navigate(-1)
  }

  function handleEdit(data) {
    updateBook(book.id, data)
      .then(() => {
        setEditing(false)
        setNotice({ type: 'success', text: 'Book saved.' })
      })
      .catch((err) => setNotice({ type: 'error', text: `Could not save: ${err.message}` }))
  }

  function handleDelete() {
    if (!window.confirm(`Delete "${book.title}"?`)) return
    deleteBook(book.id)
      .then(() => navigate('/books'))
      .catch((err) => setNotice({ type: 'error', text: `Could not delete: ${err.message}` }))
  }

  const links = (
    <div className="details-links">
      <button onClick={goBack}>← Back</button>
      <Link to="/books" className="button">
        All books
      </Link>
    </div>
  )

  let content
  if (notFound) {
    content = (
      <>
        <h1>Book not found</h1>
        <p className="message">There is no book with id "{id}". It may have been deleted or the link is wrong.</p>
      </>
    )
  } else if (error) {
    content = <ErrorMessage text={error} onRetry={reload} />
  } else if (loading || !book) {
    content = <Loader text="Loading book..." />
  } else if (editing) {
    content = <BookForm title="Edit book" initialBook={book} saving={saving} onSubmit={handleEdit} onCancel={() => setEditing(false)} />
  } else {
    content = (
      <div className="details">
        <div className="details-title">
          <h1>{book.title}</h1>
          <FavoriteButton book={book} />
        </div>
        <p className="description">{book.description}</p>

        {/* 12 полей книги */}
        <dl className="fields">
          <dt>Author</dt>
          <dd>{book.author}</dd>
          <dt>Genre</dt>
          <dd>
            <Link to={`/books?genre=${encodeURIComponent(book.genre)}`}>{book.genre}</Link>
          </dd>
          <dt>Language</dt>
          <dd>
            <Link to={`/books?language=${encodeURIComponent(book.language)}`}>{book.language}</Link>
          </dd>
          <dt>Year</dt>
          <dd>{book.year}</dd>
          <dt>Pages</dt>
          <dd>{book.pages}</dd>
          <dt>Rating</dt>
          <dd>⭐ {book.rating} / 5</dd>
          <dt>ISBN</dt>
          <dd>{book.isbn}</dd>
          <dt>Shelf</dt>
          <dd>{book.shelf}</dd>
          <dt>Copies</dt>
          <dd>{book.copies}</dd>
          <dt>Available</dt>
          <dd>
            <span className={book.available > 0 ? 'badge available' : 'badge borrowed'}>
              {book.available > 0 ? `${book.available} on the shelf` : 'all copies on loan'}
            </span>
          </dd>
          <dt>Reading time</dt>
          <dd>~{Math.round(book.pages / 40)} hours</dd>
          <dt>ID</dt>
          <dd>{book.id}</dd>
        </dl>

        {user ? (
          <>
            <div className="details-buttons">
              <button onClick={() => setEditing(true)} disabled={saving}>
                Edit
              </button>
              <button className="danger" onClick={handleDelete} disabled={saving}>
                Delete
              </button>
            </div>

            {book.available > 0 ? (
              <IssueLoanForm fixedBook={book} />
            ) : (
              <p className="message">All copies are on loan. Return a copy to issue it again.</p>
            )}

            <h2 className="section-title">Loan history</h2>
            {loansQuery.error ? (
              <ErrorMessage text={loansQuery.error} onRetry={loansQuery.reload} />
            ) : loansQuery.loading ? (
              <Loader text="Loading loans..." />
            ) : (
              <LoansTable loans={loansQuery.list.items} showBook={false} />
            )}
          </>
        ) : (
          <p className="info">
            <Link to="/login">Log in</Link> as library staff to issue this book, edit it or see its loan history.
          </p>
        )}
      </div>
    )
  }

  return (
    <section className="panel">
      {links}
      <Notice type={notice.type} text={notice.text} onClose={() => setNotice({ type: '', text: '' })} />
      {content}
    </section>
  )
}

export default BookDetailsPage
