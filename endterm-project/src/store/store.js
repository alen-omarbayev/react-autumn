// STORE - одно общее хранилище состояния приложения
import { configureStore } from '@reduxjs/toolkit'
import booksReducer from '../features/books/booksSlice.js'
import bookDetailsReducer from '../features/books/bookDetailsSlice.js'
import readersReducer from '../features/readers/readersSlice.js'
import loansReducer from '../features/loans/loansSlice.js'
import favoritesReducer from '../features/favorites/favoritesSlice.js'
import discoverReducer from '../features/discover/discoverSlice.js'

export const store = configureStore({
  reducer: {
    books: booksReducer, //             списки книг, все книги, значения фильтров
    bookDetails: bookDetailsReducer, // открытая книга + create/update/delete книг
    readers: readersReducer, //         читатели (CRUD)
    loans: loansReducer, //             выдачи (бизнес-операция)
    favorites: favoritesReducer, //     избранное текущего пользователя
    discover: discoverReducer, //       поиск Open Library (из task 7)
  },
})
