// СЛАЙС "loans" - выдачи книг (БИЗНЕС-ФУНКЦИЯ, связывает книги и читателей)
//   list - выдачи для текущей страницы (Loans, детали книги, детали читателя, профиль)
//   all  - все выдачи (для Dashboard)
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as loansApi from '../../services/loansApi.js'

const FRESH_TIME = 60 * 1000

// THUNK: список выдач. query = "?status=overdue" или "?readerId=3" или "?bookId=12"
export const fetchLoans = createAsyncThunk('loans/fetchLoans', async ({ query }) => loansApi.getLoans(query), {
  condition: ({ query, force }, { getState }) => {
    const list = getState().loans.list
    if (force) return true
    if (list.status === 'loading' && list.query === query) return false
    const fresh = Date.now() - list.loadedAt < FRESH_TIME
    if (list.status === 'succeeded' && list.query === query && fresh && !list.stale) return false
    return true
  },
})

export const fetchAllLoans = createAsyncThunk('loans/fetchAllLoans', async () => loansApi.getLoans(''), {
  condition: ({ force } = {}, { getState }) => {
    const all = getState().loans.all
    if (force) return true
    if (all.status === 'loading') return false
    const fresh = Date.now() - all.loadedAt < FRESH_TIME
    if (all.status === 'succeeded' && fresh && !all.stale) return false
    return true
  },
})

// БИЗНЕС-ОПЕРАЦИИ (мутации): выдать книгу и вернуть книгу
export const issueLoan = createAsyncThunk('loans/issueLoan', async ({ bookId, readerId, userId }) =>
  loansApi.issueLoan({ bookId, readerId, userId }),
)
export const returnLoan = createAsyncThunk('loans/returnLoan', async (loanId) => loansApi.returnLoan(loanId))

const initialState = {
  list: { query: null, items: [], status: 'idle', error: null, requestId: null, loadedAt: 0, stale: false },
  all: { items: [], status: 'idle', error: null, requestId: null, loadedAt: 0, stale: false },
  saving: false,
}

function markStale(state) {
  state.list.stale = true
  state.all.stale = true
}

const loansSlice = createSlice({
  name: 'loans',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLoans.pending, (state, action) => {
        // ДРУГОЙ запрос (новые фильтры) -> старые данные не показываем.
        // ТОТ ЖЕ запрос (перезагрузка после изменений) -> старые данные остаются на экране, пока грузим новые.
        if (state.list.query !== action.meta.arg.query) {
          state.list.items = []
          state.list.loadedAt = 0
        }
        state.list.status = 'loading'
        state.list.error = null
        state.list.query = action.meta.arg.query
        state.list.requestId = action.meta.requestId
      })
      .addCase(fetchLoans.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'succeeded'
        state.list.items = action.payload
        state.list.loadedAt = Date.now()
        state.list.stale = false
      })
      .addCase(fetchLoans.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'failed'
        state.list.error = action.error.message
      })

      .addCase(fetchAllLoans.pending, (state, action) => {
        state.all.status = 'loading'
        state.all.error = null
        state.all.requestId = action.meta.requestId
      })
      .addCase(fetchAllLoans.fulfilled, (state, action) => {
        if (state.all.requestId !== action.meta.requestId) return
        state.all.status = 'succeeded'
        state.all.items = action.payload
        state.all.loadedAt = Date.now()
        state.all.stale = false
      })
      .addCase(fetchAllLoans.rejected, (state, action) => {
        if (state.all.requestId !== action.meta.requestId) return
        state.all.status = 'failed'
        state.all.error = action.error.message
      })

      // ===== выдача =====
      .addCase(issueLoan.pending, (state) => {
        state.saving = true
      })
      .addCase(issueLoan.fulfilled, (state) => {
        state.saving = false
        markStale(state) // списки выдач перезагрузятся
      })
      .addCase(issueLoan.rejected, (state) => {
        state.saving = false
      })

      // ===== возврат =====
      .addCase(returnLoan.pending, (state) => {
        state.saving = true
      })
      .addCase(returnLoan.fulfilled, (state, action) => {
        state.saving = false
        // сразу показываем новый статус в текущем списке, потом перезагрузим
        state.list.items = state.list.items.map((l) => (l.id === action.payload.id ? action.payload : l))
        markStale(state)
      })
      .addCase(returnLoan.rejected, (state) => {
        state.saving = false
      })

      // читателя изменили или удалили -> имена в выдачах могли поменяться
      .addMatcher(
        (action) => action.type === 'readers/updateReader/fulfilled' || action.type === 'readers/deleteReader/fulfilled',
        markStale,
      )
  },
})

export default loansSlice.reducer
