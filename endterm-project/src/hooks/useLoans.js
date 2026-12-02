import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useFetchList from './useFetchList.js'
import { fetchLoans, fetchAllLoans, issueLoan, returnLoan } from '../features/loans/loansSlice.js'
import { selectLoansList, selectAllLoansState, selectLoansSaving } from '../features/selectors.js'
import { useAuth } from '../context/AuthContext.jsx'

// Список выдач: query = "?status=overdue", "?readerId=3", "?bookId=12", "?createdBy=<uid>"
export function useLoans(query, enabled = true) {
  return useFetchList(selectLoansList, fetchLoans, query, enabled)
}

// Все выдачи (Dashboard)
export function useAllLoans() {
  const dispatch = useDispatch()
  const all = useSelector(selectAllLoansState)

  useEffect(() => {
    dispatch(fetchAllLoans())
  }, [dispatch, all.stale])

  return {
    loans: all.items,
    loading: all.status === 'loading' || all.status === 'idle',
    error: all.status === 'failed' ? all.error : null,
    reload: () => dispatch(fetchAllLoans({ force: true })),
  }
}

// БИЗНЕС-ХУК: выдать / вернуть книгу. Запоминаем, КТО оформил выдачу (uid сотрудника).
export function useLoanActions() {
  const dispatch = useDispatch()
  const { user } = useAuth()
  const saving = useSelector(selectLoansSaving)
  const uid = user ? user.uid : null

  const issue = useCallback(
    (bookId, readerId) => dispatch(issueLoan({ bookId, readerId, userId: uid })).unwrap(),
    [dispatch, uid],
  )
  const giveBack = useCallback((loanId) => dispatch(returnLoan(loanId)).unwrap(), [dispatch])

  return { saving, issueLoan: issue, returnLoan: giveBack }
}
