import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

// ХУК ЗАГРУЗКИ ДАННЫХ (data-fetching hook) - общий для книг, читателей и выдач.
// selectList - селектор куска state ({ query, items, status, error, stale })
// fetchThunk - thunk, который грузит данные
// query      - строка запроса из URL ("?genre=Fantasy&page=2")
// Возвращает { list, loading, error, reload }
function useFetchList(selectList, fetchThunk, query, enabled = true) {
  const dispatch = useDispatch()
  const list = useSelector(selectList)

  // грузим при смене запроса и когда данные устарели после изменений (stale)
  useEffect(() => {
    if (enabled) {
      dispatch(fetchThunk({ query }))
    }
  }, [dispatch, fetchThunk, query, list.stale, enabled])

  // useCallback - функция не создаётся заново при каждой перерисовке
  const reload = useCallback(() => dispatch(fetchThunk({ query, force: true })), [dispatch, fetchThunk, query])

  // в store может лежать результат ДРУГОГО запроса (прошлого фильтра) - его не показываем
  const isCurrent = list.query === query

  // уже есть загруженные данные этого запроса (loadedAt > 0) -> показываем их,
  // даже если сейчас идёт фоновая перезагрузка (после выдачи/возврата и т.п.)
  const hasData = isCurrent && list.loadedAt > 0

  return {
    list: hasData || (isCurrent && list.status === 'succeeded') ? list : null,
    loading: enabled && !hasData && (!isCurrent || list.status === 'loading' || list.status === 'idle'),
    refreshing: hasData && list.status === 'loading', // фоновая перезагрузка
    error: isCurrent && list.status === 'failed' ? list.error : null,
    reload,
  }
}

export default useFetchList
