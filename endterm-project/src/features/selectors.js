// СЕЛЕКТОРЫ - функции, которые достают данные из store.
// Простые - просто берут кусок state. Мемоизированные (createSelector) - запоминают результат
// и пересчитывают его, только когда входные данные поменялись.
import { createSelector } from '@reduxjs/toolkit'

// ---------- простые ----------
export const selectBooksList = (state) => state.books.list
export const selectAllBooksState = (state) => state.books.all
export const selectAllBooks = (state) => state.books.all.items
export const selectFilterOptions = (state) => state.books.filterOptions
export const selectBookDetails = (state) => state.bookDetails
export const selectReadersList = (state) => state.readers.list
export const selectReaderDetails = (state) => state.readers.details
export const selectReadersSaving = (state) => state.readers.saving
export const selectLoansList = (state) => state.loans.list
export const selectAllLoansState = (state) => state.loans.all
export const selectAllLoans = (state) => state.loans.all.items
export const selectLoansSaving = (state) => state.loans.saving
export const selectFavorites = (state) => state.favorites.items

// ---------- мемоизированные ----------

// Set с id избранных книг - чтобы быстро проверять "в избранном ли книга" на каждой карточке
export const selectFavoriteIds = createSelector([selectFavorites], (favorites) =>
  new Set(favorites.map((f) => f.bookId)),
)

const selectGenreArg = (state, genre) => genre

// книги после фильтра Dashboard по жанру ('' = все)
export const selectFilteredBooks = createSelector([selectAllBooks, selectGenreArg], (books, genre) =>
  genre ? books.filter((b) => b.genre === genre) : books,
)

// выдачи книг этого жанра
export const selectFilteredLoans = createSelector(
  [selectAllLoans, selectFilteredBooks, selectGenreArg],
  (loans, books, genre) => {
    if (!genre) return loans
    const ids = new Set(books.map((b) => b.id))
    return loans.filter((l) => ids.has(l.bookId))
  },
)

// СТАТИСТИКА для Dashboard (минимум 4 вычисляемых показателя)
export const selectDashboardStats = createSelector([selectFilteredBooks, selectFilteredLoans], (books, loans) => {
  const totalCopies = books.reduce((sum, b) => sum + b.copies, 0)
  const available = books.reduce((sum, b) => sum + b.available, 0)
  const activeLoans = loans.filter((l) => l.status !== 'returned')
  return {
    titles: books.length,
    totalCopies,
    onLoan: totalCopies - available,
    overdue: loans.filter((l) => l.status === 'overdue').length,
    finesCollected: loans.reduce((sum, l) => sum + (l.fine || 0), 0),
    expectedFines: loans.reduce((sum, l) => sum + (l.status === 'overdue' ? l.expectedFine : 0), 0),
    activeReaders: new Set(activeLoans.map((l) => l.readerId)).size,
    avgRating: books.length ? books.reduce((sum, b) => sum + b.rating, 0) / books.length : 0,
  }
})

// РАЗБИВКА 1: книги по жанрам (всегда по всем книгам)
export const selectBooksByGenre = createSelector([selectAllBooks], (books) => {
  const counts = {}
  for (const b of books) counts[b.genre] = (counts[b.genre] || 0) + 1
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
})

// РАЗБИВКА 2: выдачи по статусу
export const selectLoansByStatus = createSelector([selectFilteredLoans], (loans) =>
  ['active', 'overdue', 'returned'].map((status) => ({
    name: status,
    count: loans.filter((l) => l.status === status).length,
  })),
)

// РАЗБИВКА 3: самые активные читатели (по числу выдач)
export const selectTopReaders = createSelector([selectFilteredLoans], (loans) => {
  const byReader = {}
  for (const l of loans) {
    byReader[l.readerId] = byReader[l.readerId] || { id: l.readerId, name: l.readerName, count: 0 }
    byReader[l.readerId].count += 1
  }
  return Object.values(byReader)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

// Жанры для select на Dashboard
export const selectDashboardGenres = createSelector([selectAllBooks], (books) =>
  [...new Set(books.map((b) => b.genre))].sort(),
)
