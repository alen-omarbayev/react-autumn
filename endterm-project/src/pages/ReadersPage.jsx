import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useReaders, useReaderActions } from '../hooks/useReaders.js'
import useDebounce from '../hooks/useDebounce.js'
import ReaderForm from '../components/ReaderForm.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import Notice from '../components/Notice.jsx'
import { LIBRARY_RULES } from '../services/settings.js'

// УПРАВЛЕНИЕ ЧИТАТЕЛЯМИ (вторая сущность): список + создание + редактирование + удаление
function ReadersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const membership = searchParams.get('membership') || ''

  const apiQuery = useMemo(() => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (membership) params.set('membership', membership)
    params.set('limit', '100')
    return '?' + params.toString()
  }, [q, membership])

  const { list, loading, error, reload } = useReaders(apiQuery)
  const { saving, createReader, updateReader, deleteReader } = useReaderActions()

  // UI-состояние формы: null - закрыта, 'new' - новый читатель, объект - редактируем этого
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState({ type: '', text: '' })

  // поиск с debounce -> в URL
  const [searchText, setSearchText] = useState(q)
  const debounced = useDebounce(searchText, 400)
  useEffect(() => {
    if (debounced !== q) updateParam('q', debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  function updateParam(name, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next)
  }

  function handleSave(data) {
    setNotice({ type: '', text: '' })
    const request = editing === 'new' ? createReader(data) : updateReader(editing.id, data)
    request
      .then((saved) => {
        setEditing(null)
        setNotice({ type: 'success', text: editing === 'new' ? `Reader ${saved.name} added.` : `Reader ${saved.name} updated.` })
      })
      .catch((err) => setNotice({ type: 'error', text: err.message }))
  }

  function handleDelete(reader) {
    if (!window.confirm(`Delete reader ${reader.name}?`)) return
    deleteReader(reader.id)
      .then(() => setNotice({ type: 'success', text: `Reader ${reader.name} deleted.` }))
      .catch((err) => setNotice({ type: 'error', text: err.message }))
  }

  let content
  if (error) {
    content = <ErrorMessage text={error} onRetry={reload} />
  } else if (loading) {
    content = <Loader text="Loading readers..." />
  } else if (list.items.length === 0) {
    content = <p className="message">No readers found.</p>
  } else {
    content = (
      <div className="card-grid">
        {list.items.map((reader) => (
          <div key={reader.id} className="card reader-card">
            <div className="card-top">
              <span className={`badge ${reader.membership}`}>{LIBRARY_RULES.memberships[reader.membership].label}</span>
              {reader.overdueLoans > 0 && <span className="badge overdue">{reader.overdueLoans} overdue</span>}
            </div>
            <h3 className="card-title">
              <Link to={`/readers/${reader.id}`}>{reader.name}</Link>
            </h3>
            <p className="card-author">{reader.email}</p>
            <p className="card-author">{reader.phone || 'no phone'}</p>
            <div className="card-bottom">
              <span>
                📚 {reader.activeLoans} / {LIBRARY_RULES.memberships[reader.membership].maxLoans} on hand
              </span>
            </div>
            <div className="card-actions">
              <button onClick={() => setEditing(reader)} disabled={saving}>
                Edit
              </button>
              <button className="danger" onClick={() => handleDelete(reader)} disabled={saving}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <section>
      <div className="page-header">
        <h1>Readers {list && <span className="count">({list.total})</span>}</h1>
        <div className="header-buttons">
          <button className="primary" onClick={() => setEditing('new')} disabled={editing !== null}>
            + Add reader
          </button>
        </div>
      </div>

      <Notice type={notice.type} text={notice.text} onClose={() => setNotice({ type: '', text: '' })} />

      {editing && (
        <ReaderForm
          // key - чтобы форма заполнилась заново при выборе другого читателя
          key={editing === 'new' ? 'new' : editing.id}
          title={editing === 'new' ? 'New reader' : `Edit ${editing.name}`}
          initialReader={editing === 'new' ? undefined : editing}
          saving={saving}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="filters">
        <input
          type="search"
          className="filter-search"
          placeholder="Search by name or email..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search readers"
        />
        <select value={membership} onChange={(e) => updateParam('membership', e.target.value)} aria-label="Membership">
          <option value="">All memberships</option>
          {Object.entries(LIBRARY_RULES.memberships).map(([key, rule]) => (
            <option key={key} value={key}>
              {rule.label}
            </option>
          ))}
        </select>
      </div>

      {content}
    </section>
  )
}

export default ReadersPage
