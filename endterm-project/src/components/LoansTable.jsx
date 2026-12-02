import { useState } from 'react'
import { Link } from 'react-router'
import { useLoanActions } from '../hooks/useLoans.js'
import { formatDate, formatMoney } from '../utils/format.js'
import Notice from './Notice.jsx'

// Таблица выдач с кнопкой "Return". На телефоне строки превращаются в карточки (CSS).
function LoansTable({ loans, showBook = true, showReader = true }) {
  const { returnLoan, saving } = useLoanActions()
  const [result, setResult] = useState({ type: '', text: '' })

  function handleReturn(loan) {
    returnLoan(loan.id)
      .then((returned) =>
        setResult({
          type: 'success',
          text: returned.fine > 0
            ? `"${returned.bookTitle}" returned. Late fee: ${formatMoney(returned.fine)}.`
            : `"${returned.bookTitle}" returned on time.`,
        }),
      )
      .catch((err) => setResult({ type: 'error', text: err.message }))
  }

  if (loans.length === 0) {
    return <p className="message">No loans here yet.</p>
  }

  return (
    <>
      <Notice type={result.type} text={result.text} onClose={() => setResult({ type: '', text: '' })} />
      <table className="loans-table">
        <thead>
          <tr>
            {showBook && <th>Book</th>}
            {showReader && <th>Reader</th>}
            <th>Issued</th>
            <th>Due</th>
            <th>Status</th>
            <th>Fine</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id} className={loan.status}>
              {showBook && (
                <td data-label="Book">
                  <Link to={`/books/${loan.bookId}`}>{loan.bookTitle}</Link>
                </td>
              )}
              {showReader && (
                <td data-label="Reader">
                  <Link to={`/readers/${loan.readerId}`}>{loan.readerName}</Link>
                </td>
              )}
              <td data-label="Issued">{formatDate(loan.issuedAt)}</td>
              <td data-label="Due">{formatDate(loan.dueAt)}</td>
              <td data-label="Status">
                <span className={`badge ${loan.status}`}>
                  {loan.status}
                  {loan.status === 'overdue' && ` (${loan.lateDays} d)`}
                </span>
              </td>
              <td data-label="Fine">
                {loan.status === 'overdue' ? `~${formatMoney(loan.expectedFine)}` : loan.fine ? formatMoney(loan.fine) : '—'}
              </td>
              <td>
                {loan.status !== 'returned' && (
                  <button onClick={() => handleReturn(loan)} disabled={saving}>
                    Return
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default LoansTable
