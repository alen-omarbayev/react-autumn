// API КНИГ (главная сущность).
// GET /books?q=&genre=&language=&availability=&minRating=&yearFrom=&yearTo=&sort=&order=&page=&limit=
import { readTable, writeTable, nextId, fakeRequest, paginate } from './db.js'

const SORT_FIELDS = ['title', 'author', 'year', 'rating', 'pages']

// СПИСОК: поиск, 6 фильтров, сортировка, пагинация - всё на стороне "сервера"
export function getBooks(query = '') {
  return fakeRequest(() => {
    const params = new URLSearchParams(query)
    const q = (params.get('q') || '').toLowerCase()
    const genre = params.get('genre') || ''
    const language = params.get('language') || ''
    const availability = params.get('availability') || '' // 'available' | 'unavailable'
    const minRating = Number(params.get('minRating')) || 0
    const yearFrom = Number(params.get('yearFrom')) || 0
    const yearTo = Number(params.get('yearTo')) || 0
    const sort = SORT_FIELDS.includes(params.get('sort')) ? params.get('sort') : 'title'
    const order = params.get('order') === 'desc' ? 'desc' : 'asc'
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 12))

    let books = readTable('books')

    // ПОИСК по названию, автору, ISBN
    if (q) {
      books = books.filter(
        (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q),
      )
    }
    // ФИЛЬТРЫ
    if (genre) books = books.filter((b) => b.genre === genre)
    if (language) books = books.filter((b) => b.language === language)
    if (availability === 'available') books = books.filter((b) => b.available > 0)
    if (availability === 'unavailable') books = books.filter((b) => b.available === 0)
    if (minRating) books = books.filter((b) => b.rating >= minRating)
    if (yearFrom) books = books.filter((b) => b.year >= yearFrom)
    if (yearTo) books = books.filter((b) => b.year <= yearTo)

    // СОРТИРОВКА
    books = [...books].sort((a, b) => {
      const result = typeof a[sort] === 'string' ? a[sort].localeCompare(b[sort]) : a[sort] - b[sort]
      return order === 'desc' ? -result : result
    })

    return paginate(books, page, limit)
  })
}

// ДЕТАЛИ: одна книга по id
export function getBook(id) {
  return fakeRequest(() => {
    const book = readTable('books').find((b) => b.id === Number(id))
    if (!book) throw new Error('Book not found')
    return book
  })
}

// Значения для выпадающих фильтров (жанры и языки)
export function getBookFilterOptions() {
  return fakeRequest(() => {
    const books = readTable('books')
    return {
      genres: [...new Set(books.map((b) => b.genre))].sort(),
      languages: [...new Set(books.map((b) => b.language))].sort(),
    }
  })
}

function validateBook(data) {
  if (!data.title?.trim() || !data.author?.trim()) throw new Error('Title and author are required')
  if (data.rating < 0 || data.rating > 5) throw new Error('Rating must be from 0 to 5')
  if (data.copies < 1) throw new Error('A book must have at least 1 copy')
}

export function createBook(data) {
  return fakeRequest(() => {
    validateBook(data)
    const books = readTable('books')
    const book = { ...data, id: nextId(books), available: data.copies }
    writeTable('books', [...books, book])
    return book
  })
}

export function updateBook(id, changes) {
  return fakeRequest(() => {
    const books = readTable('books')
    const old = books.find((b) => b.id === Number(id))
    if (!old) throw new Error('Book not found')
    const updated = { ...old, ...changes, id: old.id }
    validateBook(updated)
    // если поменяли число экземпляров - пересчитываем, сколько на полке
    const onLoan = old.copies - old.available
    if (updated.copies < onLoan) throw new Error(`${onLoan} copies are on loan, copies cannot be less`)
    updated.available = updated.copies - onLoan
    writeTable('books', books.map((b) => (b.id === old.id ? updated : b)))
    return updated
  })
}

export function deleteBook(id) {
  return fakeRequest(() => {
    const bookId = Number(id)
    const active = readTable('loans').some((l) => l.bookId === bookId && !l.returnedAt)
    if (active) throw new Error('This book is on loan. Return it before deleting')
    writeTable('books', readTable('books').filter((b) => b.id !== bookId))
    return { id: bookId }
  })
}
