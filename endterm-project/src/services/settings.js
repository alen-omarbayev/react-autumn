// Ключи localStorage для fake API (у каждой "таблицы" свой ключ).
// Префикс endterm- - чтобы не мешать прошлым заданиям на том же сайте.
export const STORAGE_KEYS = {
  books: 'endterm-books',
  readers: 'endterm-readers',
  loans: 'endterm-loans',
  favorites: 'endterm-favorites-', // + uid пользователя или 'guest'
}

// Настройки fake API: задержка ответа и шанс ошибки (как у настоящего сервера)
export const API_CONFIG = {
  minDelay: 300,
  maxDelay: 1000,
  errorChance: 0.05, // 5% запросов падают с ошибкой -> видно обработку ошибок и кнопку Try again
}

// Правила библиотеки (бизнес-логика выдач)
export const LIBRARY_RULES = {
  // сколько книг одновременно может быть у читателя и на сколько дней выдаём
  memberships: {
    student: { label: 'Student', maxLoans: 3, loanDays: 14 },
    standard: { label: 'Standard', maxLoans: 5, loanDays: 14 },
    premium: { label: 'Premium', maxLoans: 10, loanDays: 30 },
  },
  finePerDay: 100, // штраф за каждый день просрочки, ₸
}
