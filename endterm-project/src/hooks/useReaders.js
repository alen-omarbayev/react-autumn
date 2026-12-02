import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useFetchList from './useFetchList.js'
import {
  fetchReaders,
  fetchReaderById,
  createReader,
  updateReader,
  deleteReader,
} from '../features/readers/readersSlice.js'
import { selectReadersList, selectReaderDetails, selectReadersSaving } from '../features/selectors.js'

// enabled = false -> не грузим (например, в форме выдачи, где читатель уже выбран)
export function useReaders(query, enabled = true) {
  return useFetchList(selectReadersList, fetchReaders, query, enabled)
}

export function useReader(id) {
  const dispatch = useDispatch()
  const details = useSelector(selectReaderDetails)
  const isValidId = /^\d+$/.test(id)

  useEffect(() => {
    if (isValidId) dispatch(fetchReaderById({ id }))
  }, [dispatch, id, isValidId, details.stale])

  const isCurrent = details.id === id
  return {
    reader: isCurrent ? details.reader : null,
    loading: isValidId && (!isCurrent || (details.status === 'loading' && !details.reader)),
    error: isCurrent ? details.error : null,
    notFound: !isValidId || (isCurrent && details.notFound),
    reload: () => dispatch(fetchReaderById({ id, force: true })),
  }
}

export function useReaderActions() {
  const dispatch = useDispatch()
  const saving = useSelector(selectReadersSaving)

  const create = useCallback((data) => dispatch(createReader(data)).unwrap(), [dispatch])
  const update = useCallback((id, changes) => dispatch(updateReader({ id, changes })).unwrap(), [dispatch])
  const remove = useCallback((id) => dispatch(deleteReader(id)).unwrap(), [dispatch])

  return { saving, createReader: create, updateReader: update, deleteReader: remove }
}
