import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useLoans } from '../hooks/useLoans.js'
import useDebounce from '../hooks/useDebounce.js'
import IssueLoanForm from '../components/IssueLoanForm.jsx'
import LoansTable from '../components/LoansTable.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'

const TABS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'returned', label: 'Returned' },
]

// ВЫДАЧИ - бизнес-функция: выдать книгу читателю, вернуть, видеть просрочки и штрафы
function LoansPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || ''
  const q = searchParams.get('q') || ''

  const apiQuery = useMemo(() => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (q) params.set('q', q)
    return '?' + params.toString()
  }, [status, q])

  const { list, loading, error, reload } = useLoans(apiQuery)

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

  return (
    <section>
      <div className="page-header">
        <h1>Loans</h1>
        <button onClick={reload}>Reload</button>
      </div>

      <IssueLoanForm />

      <div className="tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={status === tab.value}
            className={status === tab.value ? 'primary' : ''}
            onClick={() => updateParam('status', tab.value)}
          >
            {tab.label}
          </button>
        ))}
        <input
          type="search"
          className="filter-search"
          placeholder="Search by book or reader..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search loans"
        />
      </div>

      {error ? (
        <ErrorMessage text={error} onRetry={reload} />
      ) : loading ? (
        <Loader text="Loading loans..." />
      ) : (
        <LoansTable loans={list.items} />
      )}
    </section>
  )
}

export default LoansPage
