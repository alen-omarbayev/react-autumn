import { useParams, Link } from 'react-router'
import { useReader } from '../hooks/useReaders.js'
import { useLoans } from '../hooks/useLoans.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import IssueLoanForm from '../components/IssueLoanForm.jsx'
import LoansTable from '../components/LoansTable.jsx'
import { LIBRARY_RULES } from '../services/settings.js'
import { formatDate } from '../utils/format.js'

// Один читатель: данные + его книги + выдать ему книгу
function ReaderDetailsPage() {
  const { id } = useParams()
  const { reader, loading, error, notFound, reload } = useReader(id)
  const loansQuery = useLoans(`?readerId=${id}`, /^\d+$/.test(id))

  let content
  if (notFound) {
    content = (
      <>
        <h1>Reader not found</h1>
        <p className="message">There is no reader with id "{id}".</p>
      </>
    )
  } else if (error) {
    content = <ErrorMessage text={error} onRetry={reload} />
  } else if (loading || !reader) {
    content = <Loader text="Loading reader..." />
  } else {
    const rules = LIBRARY_RULES.memberships[reader.membership]
    content = (
      <>
        <h1>{reader.name}</h1>
        <dl className="fields">
          <dt>Email</dt>
          <dd>{reader.email}</dd>
          <dt>Phone</dt>
          <dd>{reader.phone || '—'}</dd>
          <dt>Membership</dt>
          <dd>
            {rules.label}: up to {rules.maxLoans} books for {rules.loanDays} days
          </dd>
          <dt>Member since</dt>
          <dd>{formatDate(reader.joinedAt)}</dd>
          <dt>On hand</dt>
          <dd>
            {reader.activeLoans} / {rules.maxLoans}
            {reader.overdueLoans > 0 && <span className="badge overdue"> {reader.overdueLoans} overdue</span>}
          </dd>
          <dt>All loans</dt>
          <dd>{reader.totalLoans}</dd>
        </dl>

        <IssueLoanForm fixedReader={reader} />

        <h2 className="section-title">Books of this reader</h2>
        {loansQuery.error ? (
          <ErrorMessage text={loansQuery.error} onRetry={loansQuery.reload} />
        ) : loansQuery.loading ? (
          <Loader text="Loading loans..." />
        ) : (
          <LoansTable loans={loansQuery.list.items} showReader={false} />
        )}
      </>
    )
  }

  return (
    <section className="panel">
      <div className="details-links">
        <Link to="/readers" className="button">
          ← All readers
        </Link>
      </div>
      {content}
    </section>
  )
}

export default ReaderDetailsPage
