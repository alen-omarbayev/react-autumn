// СЛАЙС "readers" - читатели (вторая сущность, полный CRUD)
//   list    - список (поиск, тип абонемента)
//   details - один читатель
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as readersApi from '../../services/readersApi.js'
import { issueLoan, returnLoan } from '../loans/loansSlice.js'

const FRESH_TIME = 60 * 1000

export const fetchReaders = createAsyncThunk('readers/fetchReaders', async ({ query }) => readersApi.getReaders(query), {
  condition: ({ query, force }, { getState }) => {
    const list = getState().readers.list
    if (force) return true
    if (list.status === 'loading' && list.query === query) return false
    const fresh = Date.now() - list.loadedAt < FRESH_TIME
    if (list.status === 'succeeded' && list.query === query && fresh && !list.stale) return false
    return true
  },
})

export const fetchReaderById = createAsyncThunk('readers/fetchReaderById', async ({ id }) => readersApi.getReader(id), {
  condition: ({ id, force }, { getState }) => {
    const details = getState().readers.details
    if (force) return true
    if (details.status === 'loading' && details.id === id) return false
    if (details.status === 'succeeded' && details.id === id && !details.stale) return false
    return true
  },
})

// CRUD
export const createReader = createAsyncThunk('readers/createReader', async (data) => readersApi.createReader(data))
export const updateReader = createAsyncThunk('readers/updateReader', async ({ id, changes }) =>
  readersApi.updateReader(id, changes),
)
export const deleteReader = createAsyncThunk('readers/deleteReader', async (id) => readersApi.deleteReader(id))

const initialState = {
  list: { query: null, items: [], total: 0, status: 'idle', error: null, requestId: null, loadedAt: 0, stale: false },
  details: { id: null, reader: null, status: 'idle', error: null, notFound: false, requestId: null, stale: false },
  saving: false,
}

function markStale(state) {
  state.list.stale = true
  state.details.stale = true
}

const readersSlice = createSlice({
  name: 'readers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ===== список =====
      .addCase(fetchReaders.pending, (state, action) => {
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
      .addCase(fetchReaders.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'succeeded'
        state.list.items = action.payload.data
        state.list.total = action.payload.total
        state.list.loadedAt = Date.now()
        state.list.stale = false
      })
      .addCase(fetchReaders.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'failed'
        state.list.error = action.error.message
      })

      // ===== один читатель =====
      .addCase(fetchReaderById.pending, (state, action) => {
        const id = action.meta.arg.id
        if (state.details.id !== id) state.details.reader = null
        state.details.id = id
        state.details.status = 'loading'
        state.details.error = null
        state.details.notFound = false
        state.details.requestId = action.meta.requestId
      })
      .addCase(fetchReaderById.fulfilled, (state, action) => {
        if (state.details.requestId !== action.meta.requestId) return
        state.details.status = 'succeeded'
        state.details.reader = action.payload
        state.details.stale = false
      })
      .addCase(fetchReaderById.rejected, (state, action) => {
        if (state.details.requestId !== action.meta.requestId) return
        state.details.status = 'failed'
        if (action.error.message === 'Reader not found') state.details.notFound = true
        else state.details.error = action.error.message
      })

      // ===== CRUD =====
      .addCase(createReader.pending, (state) => {
        state.saving = true
      })
      .addCase(createReader.fulfilled, (state) => {
        state.saving = false
        markStale(state)
      })
      .addCase(createReader.rejected, (state) => {
        state.saving = false
      })
      .addCase(updateReader.pending, (state) => {
        state.saving = true
      })
      .addCase(updateReader.fulfilled, (state, action) => {
        state.saving = false
        state.list.items = state.list.items.map((r) => (r.id === action.payload.id ? action.payload : r))
        if (state.details.reader && state.details.reader.id === action.payload.id) state.details.reader = action.payload
        markStale(state)
      })
      .addCase(updateReader.rejected, (state) => {
        state.saving = false
      })
      .addCase(deleteReader.pending, (state) => {
        state.saving = true
      })
      .addCase(deleteReader.fulfilled, (state, action) => {
        state.saving = false
        state.list.items = state.list.items.filter((r) => r.id !== action.payload.id)
        markStale(state)
      })
      .addCase(deleteReader.rejected, (state) => {
        state.saving = false
      })

      // выдали / вернули книгу -> у читателя поменялось число книг на руках
      .addCase(issueLoan.fulfilled, markStale)
      .addCase(returnLoan.fulfilled, markStale)
  },
})

export default readersSlice.reducer
