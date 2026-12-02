// СЛАЙС "favorites" - избранное ТЕКУЩЕГО пользователя (личные данные).
// uid = null -> гость (временное избранное), иначе - избранное этого пользователя.
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as favoritesService from '../../services/favoritesService.js'

// Загрузить избранное пользователя. Если вошёл - переносим в аккаунт то, что добавил как гость.
export const loadFavorites = createAsyncThunk('favorites/load', async (uid) =>
  uid ? favoritesService.mergeGuestFavorites(uid) : favoritesService.getFavorites(null),
)

export const addFavorite = createAsyncThunk('favorites/add', async ({ uid, book }) =>
  favoritesService.addFavorite(uid, book),
)
export const removeFavorite = createAsyncThunk('favorites/remove', async ({ uid, bookId }) =>
  favoritesService.removeFavorite(uid, bookId),
)
export const updateFavoriteNote = createAsyncThunk('favorites/updateNote', async ({ uid, bookId, note }) =>
  favoritesService.updateFavoriteNote(uid, bookId, note),
)

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { uid: undefined, items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFavorites.pending, (state, action) => {
        state.uid = action.meta.arg // сменился пользователь - старое избранное больше не его
        state.items = []
        state.status = 'loading'
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg) return // пока грузили, пользователь сменился
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      // add / remove / updateNote: сервис возвращает новый список - просто сохраняем его
      .addMatcher(
        (action) =>
          [addFavorite.fulfilled.type, removeFavorite.fulfilled.type, updateFavoriteNote.fulfilled.type].includes(
            action.type,
          ),
        (state, action) => {
          state.items = action.payload
        },
      )
  },
})

export default favoritesSlice.reducer
