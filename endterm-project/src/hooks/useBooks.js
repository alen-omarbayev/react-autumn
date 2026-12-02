import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useFetchList from './useFetchList.js'
import { fetchBooks, fetchAllBooks, fetchFilterOptions } from '../features/books/booksSlice.js'
import { fetchBookById, createBook, updateBook, deleteBook } from '../features/books/bookDetailsSlice.js'
import {
  selectBooksList,
  selectAllBooksState,
  selectFilterOptions,
  selectBookDetails,
} from '../features/selectors.js'

// Страница списка книг
export function useBooks(query) {
  return useFetchList(selectBooksList, fetchBooks, query)
}

// Все книги (Dashboard, форма выдачи)
export function useAllBooks(enabled = true) {
  const dispatch = useDispatch()
  const all = useSelector(selectAllBooksState)

  useEffect(() => {
    if (enabled) dispatch(fetchAllBooks())
  }, [dispatch, all.stale, enabled])

  return {
    books: all.items,
    loading: all.status === 'loading' || all.status === 'idle',
    error: all.status === 'failed' ? all.error : null,
    reload: () => dispatch(fetchAllBooks({ force: true })),
  }
}

// Жанры и языки для фильтров
export function useFilterOptions() {
  const dispatch = useDispatch()
  const options = useSelector(selectFilterOptions)

  useEffect(() => {
    dispatch(fetchFilterOptions())
  }, [dispatch, options.stale])

  return options
}

// Одна книга
export function useBook(id) {
  const dispatch = useDispatch()
  const details = useSelector(selectBookDetails)
  const isValidId = /^\d+$/.test(id)

  useEffect(() => {
    if (isValidId) dispatch(fetchBookById({ id }))
  }, [dispatch, id, isValidId, details.stale])

  const isCurrent = details.id === id
  return {
    book: isCurrent ? details.book : null,
    loading: isValidId && (!isCurrent || (details.status === 'loading' && !details.book)),
    error: isCurrent ? details.error : null,
    notFound: !isValidId || (isCurrent && details.notFound),
    reload: () => dispatch(fetchBookById({ id, force: true })),
  }
}

// Действия с книгами. .unwrap() -> обычный Promise: успех = данные, ошибка = throw
export function useBookActions() {
  const dispatch = useDispatch()
  const saving = useSelector((state) => state.bookDetails.saving)

  const create = useCallback((data) => dispatch(createBook(data)).unwrap(), [dispatch])
  const update = useCallback((id, changes) => dispatch(updateBook({ id, changes })).unwrap(), [dispatch])
  const remove = useCallback((id) => dispatch(deleteBook(id)).unwrap(), [dispatch])

  return { saving, createBook: create, updateBook: update, deleteBook: remove }
}
