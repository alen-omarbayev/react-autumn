import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router'
import { useBooks, useFilterOptions, useBookActions } from '../hooks/useBooks.js'
import useDebounce from '../hooks/useDebounce.js'
import { useAuth } from '../context/AuthContext.jsx'
import BookCard from '../components/BookCard.jsx'
import BookForm from '../components/BookForm.jsx'
import Pagination from '../components/Pagination.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import Notice from '../components/Notice.jsx'

// Все параметры поиска, которые живут в URL (и уходят в API в таком же порядке)
const PARAM_NAMES = ['q', 'genre', 'language', 'availability', 'minRating', 'yearFrom', 'yearTo', 'sort', 'order', 'page', 'limit']
const DEFAULT_LIMIT = 12
const YEARS = [1800, 1900, 1950, 1980, 2000, 2010, 2020]

function BooksPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  // URL: /books?q=dune&genre=Sci-Fi&language=English&availability=available&minRating=4
  //            &yearFrom=1950&yearTo=2000&sort=year&order=desc&page=2&limit=12
  // Всё в URL -> сохраняется после F5, работают кнопки Назад/Вперёд и ссылки.
  const [searchParams, setSearchParams] = useSearchParams()
  const get = (name) => searchParams.get(name) || ''
  const page = Number(get('page')) || 1
  const limit = Number(get('limit')) || DEFAULT_LIMIT
  const sort = get('sort') || 'title'
  const order = get('order') || 'asc'

  // Строка запроса для API. useMemo + фиксированный порядок параметров:
  // одинаковые фильтры = одинаковая строка = нет лишнего запроса.
  const apiQuery = useMemo(() => {
    const params = new URLSearchParams()
    for (const name of PARAM_NAMES) {
      const value = searchParams.get(name)
      if (value) params.set(name, value)
    }
    if (!params.get('limit')) params.set('limit', DEFAULT_LIMIT)
    return '?' + params.toString()
  }, [searchParams])

  const { list, loading, error, reload } = useBooks(apiQuery)
  const { genres, languages } = useFilterOptions()
  const { saving, createBook } = useBookActions()

  // временное UI-состояние - локальное
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState({ type: '', text: '' })

  // Меняем параметр в URL. При смене фильтра возвращаемся на 1-ю страницу.
  function setParam(name, value, resetPage = true) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    if (resetPage) next.delete('page')
    setSearchParams(next)
  }

  // DEBOUNCE поиска: в поле печатаем сразу, в URL (и в API) - через 400 мс после последней буквы
  const urlSearch = get('q')
  const [searchText, setSearchText] = useState(urlSearch)
  const debouncedSearch = useDebounce(searchText, 400)

  useEffect(() => {
    if (debouncedSearch !== urlSearch) setParam('q', debouncedSearch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  // URL изменился сам (Назад, Reset) -> обновляем текст в поле
  useEffect(() => {
    setSearchText(urlSearch)
  }, [urlSearch])

  function changeSort(value) {
    const [field, direction] = value.split('-')
    const next = new URLSearchParams(searchParams)
    next.set('sort', field)
    next.set('order', direction)
    next.delete('page')
    setSearchParams(next)
  }

  function changeLimit(newLimit) {
    setParam('limit', String(newLimit))
  }

  function resetFilters() {
    setSearchText('')
    setSearchParams({})
  }

  function handleCreate(data) {
    setNotice({ type: '', text: '' })
    createBook(data)
      .then((created) => navigate(`/books/${created.id}`))
      .catch((err) => setNotice({ type: 'error', text: `Could not add the book: ${err.message}` }))
  }

  let content
  if (error) {
    content = <ErrorMessage text={error} onRetry={reload} />
  } else if (loading) {
    content = <Loader text="Loading books..." />
  } else if (list.items.length === 0) {
    content = (
      <div className="message">
        <p>No books match your search.</p>
        <button onClick={resetFilters}>Reset filters</button>
      </div>
    )
  } else {
    content = (
      <>
        <div className="card-grid">
          {list.items.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
        <Pagination
          page={page}
          totalPages={list.totalPages}
          limit={limit}
          onPageChange={(p) => setParam('page', String(p), false)}
          onLimitChange={changeLimit}
        />
      </>
    )
  }

  return (
    <section>
      <div className="page-header">
        <h1>Books {list && <span className="count">({list.total})</span>}</h1>
        <div className="header-buttons">
          <button onClick={reload} disabled={loading && !error}>
            {loading && !error ? 'Loading...' : 'Reload'}
          </button>
          {/* добавлять книги может только сотрудник (вошедший пользователь) */}
          {user && (
            <button className="primary" onClick={() => setShowForm(true)} disabled={showForm}>
              + Add book
            </button>
          )}
        </div>
      </div>

      <Notice type={notice.type} text={notice.text} onClose={() => setNotice({ type: '', text: '' })} />

      {showForm && <BookForm title="New book" saving={saving} onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}

      <div className="filters">
        <input
          type="search"
          className="filter-search"
          placeholder="Search by title, author or ISBN..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search books"
        />

        <select value={get('genre')} onChange={(e) => setParam('genre', e.target.value)} aria-label="Genre">
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select value={get('language')} onChange={(e) => setParam('language', e.target.value)} aria-label="Language">
          <option value="">All languages</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select value={get('availability')} onChange={(e) => setParam('availability', e.target.value)} aria-label="Availability">
          <option value="">Any availability</option>
          <option value="available">Has free copies</option>
          <option value="unavailable">All copies on loan</option>
        </select>

        <select value={get('minRating')} onChange={(e) => setParam('minRating', e.target.value)} aria-label="Minimum rating">
          <option value="">Any rating</option>
          <option value="4">4.0+</option>
          <option value="4.5">4.5+</option>
        </select>

        <select value={get('yearFrom')} onChange={(e) => setParam('yearFrom', e.target.value)} aria-label="Published from">
          <option value="">From any year</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              From {y}
            </option>
          ))}
        </select>

        <select value={get('yearTo')} onChange={(e) => setParam('yearTo', e.target.value)} aria-label="Published until">
          <option value="">To any year</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              To {y}
            </option>
          ))}
        </select>

        <select value={`${sort}-${order}`} onChange={(e) => changeSort(e.target.value)} aria-label="Sort by">
          <option value="title-asc">Title A-Z</option>
          <option value="title-desc">Title Z-A</option>
          <option value="author-asc">Author A-Z</option>
          <option value="rating-desc">Best rating</option>
          <option value="year-desc">Newest first</option>
          <option value="year-asc">Oldest first</option>
          <option value="pages-asc">Shortest first</option>
        </select>

        <button onClick={resetFilters}>Reset</button>
      </div>

      {content}
    </section>
  )
}

export default BooksPage
