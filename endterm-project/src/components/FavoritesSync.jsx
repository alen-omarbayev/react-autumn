import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useAuth } from '../context/AuthContext.jsx'
import { loadFavorites } from '../features/favorites/favoritesSlice.js'

// Невидимый компонент: при входе / выходе загружает избранное нужного пользователя.
// Вошёл -> избранное по uid (+ переносим туда гостевое), вышел -> гостевое.
function FavoritesSync() {
  const dispatch = useDispatch()
  const { user, loading } = useAuth()
  const uid = user ? user.uid : null

  useEffect(() => {
    if (!loading) {
      dispatch(loadFavorites(uid))
    }
  }, [dispatch, uid, loading])

  return null
}

export default FavoritesSync
