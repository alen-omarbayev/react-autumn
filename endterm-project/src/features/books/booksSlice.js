// СЛАЙС "books" - СПИСКИ книг:
//   list          - текущая страница (поиск, фильтры, сортировка, пагинация из URL)
//   all           - все книги (для Dashboard и формы выдачи)
//   filterOptions - жанры и языки для выпадающих фильтров
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getBooks, getBookFilterOptions } from '../../services/booksApi.js'
import { createBook, updateBook, deleteBook } from './bookDetailsSlice.js'
import { issueLoan, returnLoan } from '../loans/loansSlice.js'

const FRESH_TIME = 60 * 1000 // данные свежие 1 минуту

function isFresh(loadedAt) {
  return Date.now() - loadedAt < FRESH_TIME
}

// THUNK: список книг. query = "?q=dune&genre=Sci-Fi&sort=year&order=desc&page=2&limit=12"
export const fetchBooks = createAsyncThunk('books/fetchBooks', async ({ query }) => getBooks(query), {
  // condition: не делаем запрос, если он уже идёт или данные свежие (нет лишних запросов)
  condition: ({ query, force }, { getState }) => {
    const list = getState().books.list
    if (force) return true
    if (list.status === 'loading' && list.query === query) return false
    if (list.status === 'succeeded' && list.query === query && isFresh(list.loadedAt) && !list.stale) return false
    return true
  },
})

// THUNK: все книги сразу (для Dashboard и формы выдачи)
export const fetchAllBooks = createAsyncThunk(
  'books/fetchAllBooks',
  async () => loadAllPages(),
  {
    condition: ({ force } = {}, { getState }) => {
      const all = getState().books.all
      if (force) return true
      if (all.status === 'loading') return false
      if (all.status === 'succeeded' && isFresh(all.loadedAt) && !all.stale) return false
      return true
    },
  },
)

// API отдаёт максимум 100 книг за раз -> собираем все страницы
async function loadAllPages() {
  const first = await getBooks('?limit=100&page=1')
  const rest = []
  for (let page = 2; page <= first.totalPages; page++) {
    rest.push(getBooks(`?limit=100&page=${page}`))
  }
  const pages = await Promise.all(rest)
  return [first, ...pages].flatMap((p) => p.data)
}

// THUNK: жанры и языки для фильтров
export const fetchFilterOptions = createAsyncThunk('books/fetchFilterOptions', async () => getBookFilterOptions(), {
  condition: (arg, { getState }) => {
    const options = getState().books.filterOptions
    return !(options.status === 'loading' || (options.status === 'succeeded' && !options.stale))
  },
})

const initialState = {
  list: {
    query: null, // для какого запроса загружены items
    items: [],
    total: 0,
    totalPages: 0,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    requestId: null, // id последнего запроса - защита от устаревших ответов
    loadedAt: 0,
    stale: false, // true = данные устарели после изменений
  },
  all: { items: [], status: 'idle', error: null, requestId: null, loadedAt: 0, stale: false },
  filterOptions: { genres: [], languages: [], status: 'idle', stale: false },
}

// после любых изменений книг или выдач списки нужно перезагрузить
function markStale(state) {
  state.list.stale = true
  state.all.stale = true
}

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ===== список =====
      .addCase(fetchBooks.pending, (state, action) => {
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
      .addCase(fetchBooks.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return // устаревший ответ - выбрасываем
        state.list.status = 'succeeded'
        state.list.items = action.payload.data
        state.list.total = action.payload.total
        state.list.totalPages = action.payload.totalPages
        state.list.loadedAt = Date.now()
        state.list.stale = false
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'failed'
        state.list.error = action.error.message
      })

      // ===== все книги =====
      .addCase(fetchAllBooks.pending, (state, action) => {
        state.all.status = 'loading'
        state.all.error = null
        state.all.requestId = action.meta.requestId
      })
      .addCase(fetchAllBooks.fulfilled, (state, action) => {
        if (state.all.requestId !== action.meta.requestId) return
        state.all.status = 'succeeded'
        state.all.items = action.payload
        state.all.loadedAt = Date.now()
        state.all.stale = false
      })
      .addCase(fetchAllBooks.rejected, (state, action) => {
        if (state.all.requestId !== action.meta.requestId) return
        state.all.status = 'failed'
        state.all.error = action.error.message
      })

      // ===== фильтры =====
      .addCase(fetchFilterOptions.pending, (state) => {
        state.filterOptions.status = 'loading'
      })
      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        state.filterOptions.status = 'succeeded'
        state.filterOptions.genres = action.payload.genres
        state.filterOptions.languages = action.payload.languages
        state.filterOptions.stale = false
      })
      .addCase(fetchFilterOptions.rejected, (state) => {
        state.filterOptions.status = 'failed'
      })

      // ===== РЕАКЦИЯ НА ИЗМЕНЕНИЯ (thunks из других слайсов) =====
      .addCase(updateBook.fulfilled, (state, action) => {
        const updated = action.payload
        state.list.items = state.list.items.map((b) => (b.id === updated.id ? updated : b))
        markStale(state)
        state.filterOptions.stale = true // мог появиться новый жанр/язык
      })
      .addCase(createBook.fulfilled, (state) => {
        markStale(state)
        state.filterOptions.stale = true
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.list.items = state.list.items.filter((b) => b.id !== action.payload.id)
        markStale(state)
      })
      // выдали или вернули книгу -> поменялось число свободных экземпляров
      .addCase(issueLoan.fulfilled, markStale)
      .addCase(returnLoan.fulfilled, markStale)
  },
})

export default booksSlice.reducer
