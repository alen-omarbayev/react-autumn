// ОПИСАНИЕ МОДЕЛЕЙ ДАННЫХ (схемы). Только документация - для README и защиты.

/**
 * Book - книга (главная сущность, 120 записей)
 * @typedef {Object} Book
 * @property {number} id
 * @property {string} title
 * @property {string} author
 * @property {string} genre        Fantasy, Sci-Fi, Classic, ...
 * @property {string} language     English, Russian, Kazakh, ...
 * @property {number} year         год первой публикации
 * @property {number} pages
 * @property {number} rating       0 - 5
 * @property {string} isbn
 * @property {string} shelf        место на полке, например "FAN-12"
 * @property {number} copies       сколько экземпляров всего
 * @property {number} available    сколько сейчас на полке (copies - выданные)
 * @property {string} description
 */

/**
 * Reader - читатель библиотеки (вторая сущность, полный CRUD)
 * @typedef {Object} Reader
 * @property {number} id
 * @property {string} name
 * @property {string} email        уникальный
 * @property {string} phone
 * @property {'student'|'standard'|'premium'} membership   тип абонемента (лимит книг и срок)
 * @property {string} joinedAt     дата регистрации (ISO)
 */

/**
 * Loan - выдача книги читателю (третий ресурс, связывает Book и Reader)
 * @typedef {Object} Loan
 * @property {number} id
 * @property {number} bookId
 * @property {number} readerId
 * @property {string} issuedAt     когда выдали (ISO)
 * @property {string} dueAt        вернуть до (ISO)
 * @property {string|null} returnedAt  когда вернули, null - ещё на руках
 * @property {number} fine         штраф (₸), считается при возврате
 * @property {string} createdBy    uid сотрудника, который оформил выдачу
 * Статус считается: returned (вернули) | overdue (просрочена) | active (на руках)
 */

/**
 * Favorite - избранная книга пользователя (личные данные)
 * @typedef {Object} Favorite
 * @property {number} bookId
 * @property {string} title
 * @property {string} author
 * @property {string} note         личная заметка
 * @property {string} addedAt
 */

export {}
