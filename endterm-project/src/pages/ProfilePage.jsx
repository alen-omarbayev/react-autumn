import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import useFavorites from '../hooks/useFavorites.js'
import { useLoans } from '../hooks/useLoans.js'
import LoansTable from '../components/LoansTable.jsx'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Notice from '../components/Notice.jsx'
import { formatDate } from '../utils/format.js'

// ПРОФИЛЬ (закрытая страница): аккаунт + личное избранное с заметками + моя активность
function ProfilePage() {
  const { user, logout, error } = useAuth()
  const { favorites, removeFavorite, updateNote } = useFavorites()
  // выдачи, которые оформил этот пользователь (сотрудник)
  const myLoans = useLoans(`?createdBy=${user.uid}`)

  // какую заметку сейчас редактируем
  const [editingId, setEditingId] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [notice, setNotice] = useState({ type: '', text: '' })

  function startEdit(favorite) {
    setEditingId(favorite.bookId)
    setNoteText(favorite.note)
  }

  function saveNote(bookId) {
    updateNote(bookId, noteText)
      .then(() => {
        setEditingId(null)
        setNotice({ type: 'success', text: 'Note saved.' })
      })
      .catch((err) => setNotice({ type: 'error', text: err.message }))
  }

  function handleRemove(favorite) {
    removeFavorite(favorite.bookId).then(() => setNotice({ type: 'success', text: `"${favorite.title}" removed from favorites.` }))
  }

  return (
    <section className="profile">
      <div className="panel">
        <h1>Profile</h1>
        <dl className="fields">
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>UID</dt>
          <dd className="uid">{user.uid}</dd>
          <dt>Signed in with</dt>
          <dd>{user.providerData[0]?.providerId === 'google.com' ? 'Google' : 'Email / password'}</dd>
          <dt>Account created</dt>
          <dd>{formatDate(user.metadata.creationTime)}</dd>
          <dt>Last sign in</dt>
          <dd>{formatDate(user.metadata.lastSignInTime)}</dd>
          <dt>Favorites</dt>
          <dd>{favorites.length}</dd>
          <dt>Loans issued</dt>
          <dd>{myLoans.list ? myLoans.list.items.length : '…'}</dd>
        </dl>
        {error && <p className="message error">{error}</p>}
        <button className="danger" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="panel">
        <h2>My favorite books</h2>
        <Notice type={notice.type} text={notice.text} onClose={() => setNotice({ type: '', text: '' })} />
        {favorites.length === 0 ? (
          <p className="message">
            No favorites yet. Press ☆ on any book in the <Link to="/books">catalog</Link>.
          </p>
        ) : (
          <ul className="favorite-list">
            {favorites.map((favorite) => (
              <li key={favorite.bookId}>
                <div className="favorite-head">
                  <Link to={`/books/${favorite.bookId}`}>{favorite.title}</Link>
                  <span className="card-author">{favorite.author}</span>
                </div>
                {editingId === favorite.bookId ? (
                  <div className="note-edit">
                    <textarea rows="2" value={noteText} onChange={(e) => setNoteText(e.target.value)} maxLength={200} aria-label="Note" />
                    <button className="primary" onClick={() => saveNote(favorite.bookId)}>
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                ) : (
                  <p className="note">{favorite.note || <em>No note</em>}</p>
                )}
                <div className="card-actions">
                  <button onClick={() => startEdit(favorite)}>Edit note</button>
                  <button className="danger" onClick={() => handleRemove(favorite)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel">
        <h2>Loans I issued</h2>
        {myLoans.error ? (
          <ErrorMessage text={myLoans.error} onRetry={myLoans.reload} />
        ) : myLoans.loading ? (
          <Loader text="Loading your activity..." />
        ) : (
          <LoansTable loans={myLoans.list.items} />
        )}
      </div>
    </section>
  )
}

export default ProfilePage
