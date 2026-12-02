// API ЧИТАТЕЛЕЙ (вторая сущность, полный CRUD)
// GET /readers?q=&membership=&page=&limit=
import { readTable, writeTable, nextId, fakeRequest, paginate } from './db.js'
import { LIBRARY_RULES } from './settings.js'

// добавляем к читателю посчитанные поля: сколько книг на руках, есть ли просрочка
function withStats(reader, loans) {
  const active = loans.filter((l) => l.readerId === reader.id && !l.returnedAt)
  return {
    ...reader,
    activeLoans: active.length,
    overdueLoans: active.filter((l) => new Date(l.dueAt) < new Date()).length,
    totalLoans: loans.filter((l) => l.readerId === reader.id).length,
  }
}

export function getReaders(query = '') {
  return fakeRequest(() => {
    const params = new URLSearchParams(query)
    const q = (params.get('q') || '').toLowerCase()
    const membership = params.get('membership') || ''
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Number(params.get('limit')) || 100

    const loans = readTable('loans')
    let readers = readTable('readers')
    if (q) readers = readers.filter((r) => r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q))
    if (membership) readers = readers.filter((r) => r.membership === membership)
    readers = readers.map((r) => withStats(r, loans)).sort((a, b) => a.name.localeCompare(b.name))

    return paginate(readers, page, limit)
  })
}

export function getReader(id) {
  return fakeRequest(() => {
    const reader = readTable('readers').find((r) => r.id === Number(id))
    if (!reader) throw new Error('Reader not found')
    return withStats(reader, readTable('loans'))
  })
}

// ВАЛИДАЦИЯ на стороне "сервера" (в форме есть такая же проверка - для быстрого ответа)
function validateReader(data, readers, ignoreId) {
  if (!data.name || data.name.trim().length < 2) throw new Error('Name must be at least 2 characters')
  if (!/^\S+@\S+\.\S+$/.test(data.email || '')) throw new Error('Enter a valid email')
  if (!LIBRARY_RULES.memberships[data.membership]) throw new Error('Choose a membership type')
  const sameEmail = readers.some((r) => r.email.toLowerCase() === data.email.toLowerCase() && r.id !== ignoreId)
  if (sameEmail) throw new Error('A reader with this email already exists')
}

export function createReader(data) {
  return fakeRequest(() => {
    const readers = readTable('readers')
    validateReader(data, readers, null)
    const reader = {
      id: nextId(readers),
      name: data.name.trim(),
      email: data.email.trim(),
      phone: (data.phone || '').trim(),
      membership: data.membership,
      joinedAt: new Date().toISOString(),
    }
    writeTable('readers', [...readers, reader])
    return withStats(reader, readTable('loans'))
  })
}

export function updateReader(id, changes) {
  return fakeRequest(() => {
    const readers = readTable('readers')
    const old = readers.find((r) => r.id === Number(id))
    if (!old) throw new Error('Reader not found')
    const updated = { ...old, ...changes, id: old.id }
    validateReader(updated, readers, old.id)
    writeTable('readers', readers.map((r) => (r.id === old.id ? updated : r)))
    return withStats(updated, readTable('loans'))
  })
}

export function deleteReader(id) {
  return fakeRequest(() => {
    const readerId = Number(id)
    const hasBooks = readTable('loans').some((l) => l.readerId === readerId && !l.returnedAt)
    if (hasBooks) throw new Error('The reader still has books. Return them before deleting')
    writeTable('readers', readTable('readers').filter((r) => r.id !== readerId))
    return { id: readerId }
  })
}
