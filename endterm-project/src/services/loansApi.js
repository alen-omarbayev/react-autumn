// API ВЫДАЧ (третий ресурс + бизнес-операция: связывает книги и читателей)
// GET /loans?status=&readerId=&bookId=&createdBy=&q=
// POST /loans (выдать книгу), POST /loans/:id/return (вернуть)
import { readTable, writeTable, nextId, fakeRequest } from './db.js'
import { LIBRARY_RULES } from './settings.js'

const DAY = 24 * 60 * 60 * 1000

// статус считается из дат
export function loanStatus(loan) {
  if (loan.returnedAt) return 'returned'
  if (new Date(loan.dueAt) < new Date()) return 'overdue'
  return 'active'
}

// "JOIN": добавляем к выдаче название книги, имя читателя и статус
function withDetails(loan, books, readers) {
  const book = books.find((b) => b.id === loan.bookId)
  const reader = readers.find((r) => r.id === loan.readerId)
  const status = loanStatus(loan)
  const lateDays = status === 'overdue' ? Math.ceil((Date.now() - new Date(loan.dueAt)) / DAY) : 0
  return {
    ...loan,
    status,
    bookTitle: book ? book.title : 'Deleted book',
    readerName: reader ? reader.name : 'Deleted reader',
    lateDays,
    // ожидаемый штраф для ещё не возвращённой просроченной книги
    expectedFine: lateDays * LIBRARY_RULES.finePerDay,
  }
}

export function getLoans(query = '') {
  return fakeRequest(() => {
    const params = new URLSearchParams(query)
    const status = params.get('status') || ''
    const readerId = Number(params.get('readerId')) || 0
    const bookId = Number(params.get('bookId')) || 0
    const createdBy = params.get('createdBy') || ''
    const q = (params.get('q') || '').toLowerCase()

    const books = readTable('books')
    const readers = readTable('readers')
    let loans = readTable('loans').map((loan) => withDetails(loan, books, readers))

    if (status) loans = loans.filter((l) => l.status === status)
    if (readerId) loans = loans.filter((l) => l.readerId === readerId)
    if (bookId) loans = loans.filter((l) => l.bookId === bookId)
    if (createdBy) loans = loans.filter((l) => l.createdBy === createdBy)
    if (q) loans = loans.filter((l) => l.bookTitle.toLowerCase().includes(q) || l.readerName.toLowerCase().includes(q))

    // новые сверху
    return loans.sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt))
  })
}

// БИЗНЕС-ОПЕРАЦИЯ 1: выдать книгу читателю
export function issueLoan({ bookId, readerId, userId }) {
  return fakeRequest(() => {
    const books = readTable('books')
    const readers = readTable('readers')
    const loans = readTable('loans')

    const book = books.find((b) => b.id === Number(bookId))
    const reader = readers.find((r) => r.id === Number(readerId))
    if (!book) throw new Error('Book not found')
    if (!reader) throw new Error('Reader not found')

    // ПРАВИЛА БИБЛИОТЕКИ
    if (book.available < 1) throw new Error(`No free copies of "${book.title}" right now`)
    const readerLoans = loans.filter((l) => l.readerId === reader.id && !l.returnedAt)
    const rules = LIBRARY_RULES.memberships[reader.membership]
    if (readerLoans.length >= rules.maxLoans) {
      throw new Error(`${reader.name} already has ${readerLoans.length} books (limit for ${rules.label}: ${rules.maxLoans})`)
    }
    if (readerLoans.some((l) => new Date(l.dueAt) < new Date())) {
      throw new Error(`${reader.name} has overdue books. Return them first`)
    }
    if (readerLoans.some((l) => l.bookId === book.id)) {
      throw new Error(`${reader.name} already has this book`)
    }

    // создаём выдачу и уменьшаем число книг на полке
    const now = Date.now()
    const loan = {
      id: nextId(loans),
      bookId: book.id,
      readerId: reader.id,
      issuedAt: new Date(now).toISOString(),
      dueAt: new Date(now + rules.loanDays * DAY).toISOString(),
      returnedAt: null,
      fine: 0,
      createdBy: userId || 'unknown',
    }
    writeTable('loans', [...loans, loan])
    writeTable('books', books.map((b) => (b.id === book.id ? { ...b, available: b.available - 1 } : b)))

    return withDetails(loan, readTable('books'), readers)
  })
}

// БИЗНЕС-ОПЕРАЦИЯ 2: вернуть книгу (считаем штраф за просрочку)
export function returnLoan(id) {
  return fakeRequest(() => {
    const loans = readTable('loans')
    const loan = loans.find((l) => l.id === Number(id))
    if (!loan) throw new Error('Loan not found')
    if (loan.returnedAt) throw new Error('This book is already returned')

    const now = Date.now()
    const lateDays = Math.max(0, Math.ceil((now - new Date(loan.dueAt)) / DAY))
    const returned = { ...loan, returnedAt: new Date(now).toISOString(), fine: lateDays * LIBRARY_RULES.finePerDay }

    writeTable('loans', loans.map((l) => (l.id === loan.id ? returned : l)))
    const books = readTable('books')
    writeTable('books', books.map((b) => (b.id === loan.bookId ? { ...b, available: b.available + 1 } : b)))

    return withDetails(returned, readTable('books'), readTable('readers'))
  })
}
