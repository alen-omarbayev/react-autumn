// СЛАЙС "bookDetails" - одна открытая книга + создание / изменение / удаление книг
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as booksApi from '../../services/booksApi.js'
import { issueLoan, returnLoan } from '../loans/loansSlice.js'

const FRESH_TIME = 60 * 1000

// THUNK: детали книги
export const fetchBookById = createAsyncThunk('bookDetails/fetchBookById', async ({ id }) => booksApi.getBook(id), {
  condition: ({ id, force }, { getState }) => {
    const details = getState().bookDetails
    if (force) return true
    if (details.status === 'loading' && details.id === id) return false
    const fresh = Date.now() - details.loadedAt < FRESH_TIME
    if (details.status === 'succeeded' && details.id === id && fresh && !details.stale) return false
    return true
  },
})

// THUNKS: изменения книг
export const createBook = createAsyncThunk('bookDetails/createBook', async (data) => booksApi.createBook(data))
export const updateBook = createAsyncThunk('bookDetails/updateBook', async ({ id, changes }) =>
  booksApi.updateBook(id, changes),
)
export const deleteBook = createAsyncThunk('bookDetails/deleteBook', async (id) => booksApi.deleteBook(id))

const initialState = {
  id: null, // id открытой книги (строка из URL)
  book: null,
  status: 'idle',
  error: null,
  notFound: false,
  requestId: null,
  loadedAt: 0,
  stale: false,
  saving: false, // идёт create / update / delete
}

const bookDetailsSlice = createSlice({
  name: 'bookDetails',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookById.pending, (state, action) => {
        const id = action.meta.arg.id
        if (state.id !== id) state.book = null // другая книга - старую не показываем
        state.id = id
        state.status = 'loading'
        state.error = null
        state.notFound = false
        state.requestId = action.meta.requestId
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'succeeded'
        state.book = action.payload
        state.loadedAt = Date.now()
        state.stale = false
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'failed'
        if (action.error.message === 'Book not found') state.notFound = true
        else state.error = action.error.message
      })

      // ===== мутации: saving = true пока идёт запрос =====
      .addCase(createBook.pending, (state) => {
        state.saving = true
      })
      .addCase(createBook.fulfilled, (state, action) => {
        state.saving = false
        state.id = String(action.payload.id) // новая книга сразу "открыта" - страница без загрузки
        state.book = action.payload
        state.status = 'succeeded'
        state.loadedAt = Date.now()
      })
      .addCase(createBook.rejected, (state) => {
        state.saving = false
      })
      .addCase(updateBook.pending, (state) => {
        state.saving = true
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        state.saving = false
        if (state.book && state.book.id === action.payload.id) state.book = action.payload
      })
      .addCase(updateBook.rejected, (state) => {
        state.saving = false
      })
      .addCase(deleteBook.pending, (state) => {
        state.saving = true
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.saving = false
        if (state.book && state.book.id === action.payload.id) {
          state.book = null
          state.id = null
          state.status = 'idle'
        }
      })
      .addCase(deleteBook.rejected, (state) => {
        state.saving = false
      })

      // выдали / вернули книгу -> число свободных экземпляров изменилось, перезагрузим
      .addCase(issueLoan.fulfilled, (state) => {
        state.stale = true
      })
      .addCase(returnLoan.fulfilled, (state) => {
        state.stale = true
      })
  },
})

export default bookDetailsSlice.reducer
