# Library Manager — React End-Term Project

A small library management system: a catalog of **125 books**, **readers** (full CRUD), **loans** (issue / return with
limits, due dates and late fees), personal **favorites with notes**, a **dashboard**, Firebase authentication and an
installable **PWA** that works offline.

- **Live app:** https://alen-omarbayev.github.io/react-autumn/endterm-project/
- **Repository:** https://github.com/alen-omarbayev/react-autumn/tree/main/endterm-project

## Setup

```bash
cd endterm-project
npm install
cp .env.example .env.local     # fill in your Firebase web config
npm run dev                    # http://localhost:5173/react-autumn/endterm-project/
npm run build && npm run preview   # production build with the Service Worker
npm run deploy                 # build + publish to GitHub Pages (gh-pages branch, /endterm-project)
```

### Environment variables (`.env.local`, see `.env.example`)

| Name | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sender id |
| `VITE_FIREBASE_APP_ID` | web app id |

Firebase console: enable **Email/Password** (and Google) sign-in, add the deploy domain to *Authorized domains*.

## Features

| Area | What is implemented |
|---|---|
| Routing | React Router (HashRouter), shared `RootLayout`, nested routes `/books/:id`, `/readers/:id`, `/discover/:workId`, protected routes, custom 404, **13 lazy pages** with `React.lazy` + `Suspense` |
| Pages | Home, About, Login, Signup, Books (list), Book details, Readers (secondary entity), Reader details, Loans (business feature), Dashboard, Profile (favorites + activity), Discover, Offline, 404 |
| Search | debounced search (400 ms), **6 filters** (genre, language, availability, min rating, year from, year to), **sorting** by title / author / year / rating / pages (asc/desc), pagination with **page size** 6/12/24/48 — all in the URL (`useSearchParams`) |
| Books | list and details fetched separately, details show **12 fields**, create / edit / delete for staff |
| Readers | full CRUD, validation (name, email format, unique email, phone), loading / error / success messages, persisted in localStorage |
| Loans (business feature) | issue a book to a reader → checks free copies, membership limit, overdue books, duplicates → due date; return → late fee, free copies +1. Visible on book, reader, loans, dashboard and profile pages |
| Auth | Firebase email/password + Google, password rules (8+ chars, number, special char), persistent session, `AuthContext`, protected routes, loading/error states, user shown in navbar |
| Personal | favorites with personal notes: guest → temporary (`guest` key), signed in → per user `uid`, kept after logout/login, guest favorites merged into the account on login; profile shows account info, favorites and loans issued by the user |
| State | Redux Toolkit (6 slices, 22 thunks, memoized selectors), auth in Context, UI state in `useState` |
| PWA | manifest + icons, Service Worker (pre-cached app shell, cache-first images, network-first Open Library API), versioned caches, update banner, offline page, online/offline indicator |
| UI | responsive from 320 px, hamburger menu, reusable cards / forms / loader / error / notice components, dashboard with 8 statistics and 3 breakdowns with filtering and links |

## API documentation (fake REST API, `src/services/`)

The API simulates a server: every function returns a **Promise**, waits 300–1000 ms and fails in 5% of calls.
Data lives in `localStorage` (tables `endterm-books`, `endterm-readers`, `endterm-loans`), so changes survive a reload.
Data models are documented in `src/services/models.js`.

### Books — `booksApi.js`
| Function | "Endpoint" | Description |
|---|---|---|
| `getBooks(query)` | `GET /books?q=&genre=&language=&availability=&minRating=&yearFrom=&yearTo=&sort=&order=&page=&limit=` | search, 6 filters, sorting (`title`,`author`,`year`,`rating`,`pages` + `asc`/`desc`), pagination. Returns `{ data, total, page, limit, totalPages }` |
| `getBook(id)` | `GET /books/:id` | one book, error `Book not found` |
| `getBookFilterOptions()` | `GET /books/filters` | `{ genres, languages }` |
| `createBook(data)` / `updateBook(id, changes)` / `deleteBook(id)` | `POST/PUT/DELETE /books` | validation; cannot delete a book on loan |

### Readers — `readersApi.js`
| Function | "Endpoint" | Description |
|---|---|---|
| `getReaders(query)` | `GET /readers?q=&membership=&page=&limit=` | with computed `activeLoans`, `overdueLoans`, `totalLoans` |
| `getReader(id)` | `GET /readers/:id` | error `Reader not found` |
| `createReader` / `updateReader` / `deleteReader` | `POST/PUT/DELETE /readers` | name ≥ 2, valid unique email, membership; cannot delete a reader who has books |

### Loans — `loansApi.js` (connects books and readers)
| Function | "Endpoint" | Description |
|---|---|---|
| `getLoans(query)` | `GET /loans?status=&readerId=&bookId=&createdBy=&q=` | joins book title and reader name, computes `status` (`active` / `overdue` / `returned`), `lateDays`, `expectedFine` |
| `issueLoan({ bookId, readerId, userId })` | `POST /loans` | rules: free copy exists, reader below membership limit (student 3 / standard 5 / premium 10), no overdue books, not the same book twice. Due date 14 or 30 days. `available − 1` |
| `returnLoan(id)` | `POST /loans/:id/return` | sets `returnedAt`, fine = late days × 100 ₸, `available + 1` |

### Favorites — `favoritesService.js`
Per-user keys `endterm-favorites-<uid>` (guest: `endterm-favorites-guest`): `getFavorites`, `addFavorite`, `removeFavorite`,
`updateFavoriteNote`, `mergeGuestFavorites`.

### External: Open Library — `openLibrary.js`
`searchBooks(query, page)` → `https://openlibrary.org/search.json`, `getWork(id)` → `https://openlibrary.org/works/<id>.json`.

## State management (Redux Toolkit)

| Slice | State | Thunks |
|---|---|---|
| `books` | `list` (current page), `all`, `filterOptions` | `fetchBooks`, `fetchAllBooks`, `fetchFilterOptions` |
| `bookDetails` | opened book, `saving` | `fetchBookById`, `createBook`, `updateBook`, `deleteBook` |
| `readers` | `list`, `details`, `saving` | `fetchReaders`, `fetchReaderById`, `createReader`, `updateReader`, `deleteReader` |
| `loans` | `list`, `all`, `saving` | `fetchLoans`, `fetchAllLoans`, `issueLoan`, `returnLoan` |
| `favorites` | items of the current user | `loadFavorites`, `addFavorite`, `removeFavorite`, `updateFavoriteNote` |
| `discover` | Open Library search / work | `searchDiscover`, `fetchWork` |

- **No duplicate requests:** `condition` skips a thunk if the same data is loading or fresh (< 60 s) and not stale.
- **Out-of-order responses:** `pending` saves `requestId`, `fulfilled` ignores answers from older requests.
- **Cache invalidation:** after create / update / delete / issue / return the affected lists are marked `stale` and reloaded.
- **Selectors** (`src/features/selectors.js`): simple ones + memoized `createSelector` ones (`selectFavoriteIds`, `selectDashboardStats`, `selectBooksByGenre`, `selectLoansByStatus`, `selectTopReaders`, …).

**Custom hooks:** `useDebounce` (debounce), `useFetchList` (generic data fetching: data / loading / error / reload),
`useBooks`, `useReaders`, `useLoans` + `useLoanActions` (business logic), `useFavorites` (personal feature),
`useOnlineStatus`, `useServiceWorker`.

## Project structure

```
src/
  App.jsx                routes only
  main.jsx               Provider (Redux) + AuthProvider
  layouts/RootLayout     NavBar, banners, <Outlet/>, <Suspense>
  pages/                 one file per page
  components/            BookCard, BookForm, ReaderForm, IssueLoanForm, LoansTable, Pagination, Loader, Notice, ...
  hooks/                 custom hooks
  features/              Redux slices + selectors
  store/store.js         configureStore
  services/              fake API (db, booksApi, readersApi, loansApi), favorites, Firebase auth, Open Library, Service Worker
  context/AuthContext    authentication
  utils/                 validation, formatting
sw/service-worker.js     Service Worker (built into dist/sw.js)
public/                  manifest.json, icons, offline.html
```

See `explanation.txt` for a step-by-step explanation in Russian.
