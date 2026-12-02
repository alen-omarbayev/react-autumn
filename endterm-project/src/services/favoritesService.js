// ИЗБРАННОЕ - личные данные пользователя.
// Хранится в localStorage ПО UID: у каждого пользователя свой ключ endterm-favorites-<uid>,
// у гостя - временный ключ endterm-favorites-guest. Читаем только ключ текущего пользователя,
// поэтому чужое избранное приложение не показывает.
import { STORAGE_KEYS } from './settings.js'

function keyFor(uid) {
  return STORAGE_KEYS.favorites + (uid || 'guest')
}

function read(uid) {
  return JSON.parse(localStorage.getItem(keyFor(uid)) || '[]')
}

function write(uid, favorites) {
  localStorage.setItem(keyFor(uid), JSON.stringify(favorites))
}

// Promise - чтобы работать так же, как остальные API
export async function getFavorites(uid) {
  return read(uid)
}

export async function addFavorite(uid, book) {
  const favorites = read(uid).filter((f) => f.bookId !== book.id)
  const item = { bookId: book.id, title: book.title, author: book.author, note: '', addedAt: new Date().toISOString() }
  write(uid, [item, ...favorites])
  return read(uid)
}

export async function removeFavorite(uid, bookId) {
  write(uid, read(uid).filter((f) => f.bookId !== bookId))
  return read(uid)
}

export async function updateFavoriteNote(uid, bookId, note) {
  if (note.length > 200) throw new Error('Note must be shorter than 200 characters')
  write(uid, read(uid).map((f) => (f.bookId === bookId ? { ...f, note } : f)))
  return read(uid)
}

// После входа: переносим избранное гостя в аккаунт пользователя и чистим гостевое
export async function mergeGuestFavorites(uid) {
  const guest = read(null)
  if (guest.length > 0) {
    const mine = read(uid)
    const merged = [...guest.filter((g) => !mine.some((m) => m.bookId === g.bookId)), ...mine]
    write(uid, merged)
    write(null, [])
  }
  return read(uid)
}
