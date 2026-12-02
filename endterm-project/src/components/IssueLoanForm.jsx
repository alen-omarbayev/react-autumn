import { useMemo, useState } from 'react'
import { useReaders } from '../hooks/useReaders.js'
import { useAllBooks } from '../hooks/useBooks.js'
import { useLoanActions } from '../hooks/useLoans.js'
import Notice from './Notice.jsx'

// ФОРМА ВЫДАЧИ КНИГИ (бизнес-операция).
// fixedBook  - книга уже выбрана (страница книги) -> выбираем только читателя
// fixedReader - читатель уже выбран (страница читателя) -> выбираем только книгу
function IssueLoanForm({ fixedBook, fixedReader }) {
  const { issueLoan, saving } = useLoanActions()
  const readersQuery = useReaders('?limit=100', !fixedReader)
  const { books } = useAllBooks(!fixedBook) // книга уже выбрана - список книг не нужен

  const [bookId, setBookId] = useState(fixedBook ? String(fixedBook.id) : '')
  const [readerId, setReaderId] = useState(fixedReader ? String(fixedReader.id) : '')
  const [bookSearch, setBookSearch] = useState('')
  const [result, setResult] = useState({ type: '', text: '' })

  const readers = readersQuery.list ? readersQuery.list.items : []

  // useMemo: список книг для select пересчитывается только когда меняются книги или текст поиска
  const bookOptions = useMemo(() => {
    const text = bookSearch.toLowerCase()
    return books
      .filter((b) => b.available > 0)
      .filter((b) => b.title.toLowerCase().includes(text) || b.author.toLowerCase().includes(text))
      .slice(0, 50)
  }, [books, bookSearch])

  function handleSubmit(e) {
    e.preventDefault()
    if (!bookId || !readerId) {
      setResult({ type: 'error', text: 'Choose a book and a reader.' })
      return
    }
    setResult({ type: '', text: '' })
    issueLoan(Number(bookId), Number(readerId))
      .then((loan) => {
        setResult({
          type: 'success',
          text: `"${loan.bookTitle}" issued to ${loan.readerName}. Return by ${new Date(loan.dueAt).toLocaleDateString()}.`,
        })
        if (!fixedBook) setBookId('')
        if (!fixedReader) setReaderId('')
      })
      // ошибки бизнес-правил приходят из API: нет экземпляров, лимит, просрочка...
      .catch((err) => setResult({ type: 'error', text: err.message }))
  }

  return (
    <form className="issue-form" onSubmit={handleSubmit}>
      <h3>Issue a book</h3>

      {!fixedBook && (
        <>
          <label>
            Find a book
            <input type="search" placeholder="Title or author..." value={bookSearch} onChange={(e) => setBookSearch(e.target.value)} />
          </label>
          <label>
            Book (only with free copies)
            <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
              <option value="">— choose a book —</option>
              {bookOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author} ({b.available} free)
                </option>
              ))}
            </select>
          </label>
        </>
      )}

      {!fixedReader && (
        <label>
          Reader
          <select value={readerId} onChange={(e) => setReaderId(e.target.value)}>
            <option value="">{readersQuery.loading ? 'Loading readers...' : '— choose a reader —'}</option>
            {readers.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.membership}, {r.activeLoans} on hand{r.overdueLoans ? ', has overdue!' : ''})
              </option>
            ))}
          </select>
        </label>
      )}

      <button type="submit" className="primary" disabled={saving}>
        {saving ? 'Issuing...' : 'Issue book'}
      </button>
      <Notice type={result.type} text={result.text} onClose={() => setResult({ type: '', text: '' })} />
    </form>
  )
}

export default IssueLoanForm
