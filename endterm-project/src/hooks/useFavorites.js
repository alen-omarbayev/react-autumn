import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addFavorite, removeFavorite, updateFavoriteNote } from '../features/favorites/favoritesSlice.js'
import { selectFavorites, selectFavoriteIds } from '../features/selectors.js'
import { useAuth } from '../context/AuthContext.jsx'

// БИЗНЕС-ХУК ИЗБРАННОГО.
// Гость -> избранное временное (ключ guest), вошёл -> своё у каждого пользователя (по uid).
// Загрузку при входе/выходе делает FavoritesSync (components/FavoritesSync.jsx).
function useFavorites() {
  const dispatch = useDispatch()
  const { user } = useAuth()
  const favorites = useSelector(selectFavorites)
  const favoriteIds = useSelector(selectFavoriteIds) // мемоизированный Set
  const uid = user ? user.uid : null

  const isFavorite = useCallback((bookId) => favoriteIds.has(bookId), [favoriteIds])

  const toggleFavorite = useCallback(
    (book) => {
      if (favoriteIds.has(book.id)) {
        return dispatch(removeFavorite({ uid, bookId: book.id })).unwrap()
      }
      return dispatch(addFavorite({ uid, book })).unwrap()
    },
    [dispatch, favoriteIds, uid],
  )

  const remove = useCallback((bookId) => dispatch(removeFavorite({ uid, bookId })).unwrap(), [dispatch, uid])

  const updateNote = useCallback(
    (bookId, note) => dispatch(updateFavoriteNote({ uid, bookId, note })).unwrap(),
    [dispatch, uid],
  )

  return { favorites, isGuest: !user, isFavorite, toggleFavorite, removeFavorite: remove, updateNote }
}

export default useFavorites
