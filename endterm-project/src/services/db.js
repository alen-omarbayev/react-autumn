// "БАЗА ДАННЫХ" fake API: таблицы books / readers / loans в localStorage.
// localStorage трогаем ТОЛЬКО здесь (и в favoritesService) - компоненты к нему не обращаются.
import { API_CONFIG, STORAGE_KEYS } from './settings.js'
import { buildSeed } from './seedData.js'

// Первый запуск: кладём стартовые данные
function initializeDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.books)) {
    const seed = buildSeed()
    localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(seed.books))
    localStorage.setItem(STORAGE_KEYS.readers, JSON.stringify(seed.readers))
    localStorage.setItem(STORAGE_KEYS.loans, JSON.stringify(seed.loans))
  }
}
initializeDatabase()

// прочитать / записать таблицу: readTable('books'), writeTable('books', [...])
export function readTable(name) {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS[name]) || '[]')
}

export function writeTable(name, rows) {
  localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(rows))
}

// следующий свободный id в таблице
export function nextId(rows) {
  return rows.length > 0 ? Math.max(...rows.map((row) => row.id)) + 1 : 1
}

// Имитация запроса к серверу: Promise + случайная задержка + иногда ошибка
export function fakeRequest(operation) {
  const { minDelay, maxDelay, errorChance } = API_CONFIG
  return new Promise((resolve, reject) => {
    const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay
    setTimeout(() => {
      if (Math.random() < errorChance) {
        reject(new Error('Server error, please try again'))
        return
      }
      try {
        resolve(operation())
      } catch (error) {
        reject(error) // ошибки валидации из operation тоже попадают сюда
      }
    }, delay)
  })
}

// Пагинация, общая для всех списков
export function paginate(items, page, limit) {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return { data: items.slice(start, start + limit), total, page, limit, totalPages }
}
