import { useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useAllBooks } from '../hooks/useBooks.js'
import { useAllLoans } from '../hooks/useLoans.js'
import {
  selectDashboardStats,
  selectBooksByGenre,
  selectLoansByStatus,
  selectTopReaders,
  selectDashboardGenres,
} from '../features/selectors.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import { formatMoney } from '../utils/format.js'

// ширина полоски в процентах
function percent(count, all) {
  return all > 0 ? Math.round((count / all) * 100) : 0
}

function DashboardPage() {
  const booksQuery = useAllBooks()
  const loansQuery = useAllLoans()

  // интерактивный фильтр по жанру - временное UI-состояние
  const [genre, setGenre] = useState('')

  // всё считают МЕМОИЗИРОВАННЫЕ селекторы (features/selectors.js)
  const stats = useSelector((state) => selectDashboardStats(state, genre))
  const byStatus = useSelector((state) => selectLoansByStatus(state, genre))
  const topReaders = useSelector((state) => selectTopReaders(state, genre))
  const byGenre = useSelector(selectBooksByGenre)
  const genres = useSelector(selectDashboardGenres)

  const error = booksQuery.error || loansQuery.error
  if (error) {
    return (
      <ErrorMessage
        text={error}
        onRetry={() => {
          booksQuery.reload()
          loansQuery.reload()
        }}
      />
    )
  }
  if ((booksQuery.loading && booksQuery.books.length === 0) || (loansQuery.loading && loansQuery.loans.length === 0)) {
    return <Loader text="Loading dashboard..." />
  }

  const totalLoans = byStatus.reduce((sum, s) => sum + s.count, 0)
  const maxGenre = byGenre.length ? byGenre[0].count : 0
  const genreParam = genre ? `&genre=${encodeURIComponent(genre)}` : ''

  return (
    <section>
      <div className="page-header">
        <h1>Dashboard</h1>
        <div className="header-buttons">
          <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Filter dashboard by genre">
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 8 вычисляемых показателей. Клик -> нужные записи */}
      <div className="stats">
        <Link to={`/books?${genreParam.slice(1)}`} className="stat">
          <span className="stat-value">{stats.titles}</span>
          <span className="stat-label">Titles</span>
        </Link>
        <div className="stat">
          <span className="stat-value">{stats.totalCopies}</span>
          <span className="stat-label">Copies in library</span>
        </div>
        <Link to="/loans?status=active" className="stat">
          <span className="stat-value">{stats.onLoan}</span>
          <span className="stat-label">Copies on loan</span>
        </Link>
        <Link to="/loans?status=overdue" className="stat warning">
          <span className="stat-value">{stats.overdue}</span>
          <span className="stat-label">Overdue loans</span>
        </Link>
        <div className="stat">
          <span className="stat-value">{stats.activeReaders}</span>
          <span className="stat-label">Readers with books</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatMoney(stats.finesCollected)}</span>
          <span className="stat-label">Fines collected</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatMoney(stats.expectedFines)}</span>
          <span className="stat-label">Fines expected</span>
        </div>
        <div className="stat">
          <span className="stat-value">{stats.avgRating.toFixed(2)}</span>
          <span className="stat-label">Average rating</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <h2>Books by genre</h2>
          {byGenre.map((item) => (
            <div key={item.name} className={item.name === genre ? 'bar-row selected' : 'bar-row'}>
              <button className="link-button" onClick={() => setGenre(item.name === genre ? '' : item.name)}>
                {item.name}
              </button>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${percent(item.count, maxGenre)}%` }} />
              </div>
              <span>{item.count}</span>
            </div>
          ))}
          <p className="hint">Click a genre to filter the whole dashboard.</p>
        </div>

        <div className="panel">
          <h2>Loans by status {genre && `(${genre})`}</h2>
          {byStatus.map((item) => (
            <div key={item.name} className="bar-row">
              <Link to={`/loans?status=${item.name}`}>{item.name}</Link>
              <div className="bar">
                <div className={`bar-fill ${item.name}`} style={{ width: `${percent(item.count, totalLoans)}%` }} />
              </div>
              <span>{item.count}</span>
            </div>
          ))}
        </div>

        <div className="panel">
          <h2>Most active readers {genre && `(${genre})`}</h2>
          {topReaders.length === 0 ? (
            <p className="message">No loans yet.</p>
          ) : (
            <ol className="top-list">
              {topReaders.map((reader) => (
                <li key={reader.id}>
                  <Link to={`/readers/${reader.id}`}>{reader.name}</Link> — {reader.count} loans
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}

export default DashboardPage
