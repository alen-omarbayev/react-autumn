// App.jsx отвечает ТОЛЬКО за маршруты (routing). Вся логика лежит в pages/, components/, hooks/, services/.
import { lazy } from 'react'
import { HashRouter, Routes, Route } from 'react-router'
import RootLayout from './layouts/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

// Lazy loading: код этих страниц скачивается только когда пользователь на них заходит.
// Пока код грузится, показывается fallback из <Suspense> (он в RootLayout).
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const BooksPage = lazy(() => import('./pages/BooksPage.jsx'))
const BookDetailsPage = lazy(() => import('./pages/BookDetailsPage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const DiscoverPage = lazy(() => import('./pages/DiscoverPage.jsx'))
const DiscoverDetailsPage = lazy(() => import('./pages/DiscoverDetailsPage.jsx'))
const OfflinePage = lazy(() => import('./pages/OfflinePage.jsx'))
const ReadersPage = lazy(() => import('./pages/ReadersPage.jsx'))
const ReaderDetailsPage = lazy(() => import('./pages/ReaderDetailsPage.jsx'))
const LoansPage = lazy(() => import('./pages/LoansPage.jsx'))

function App() {
  return (
    // HashRouter: адрес выглядит как .../endterm-project/#/books/3
    // На GitHub Pages так работают прямые ссылки и обновление страницы (F5) без 404 от сервера.
    <HashRouter>
      <Routes>
        {/* Родительский маршрут: RootLayout рисует NavBar, а внутри <Outlet /> - текущую страницу */}
        <Route path="/" element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />

          {/* Вложенные маршруты для книг: /books и /books/:id */}
          <Route path="books">
            <Route index element={<BooksPage />} />
            <Route path=":id" element={<BookDetailsPage />} />
          </Route>

          {/* Публичный API Open Library: список и детали (кэшируются Service Worker'ом) */}
          <Route path="discover">
            <Route index element={<DiscoverPage />} />
            <Route path=":workId" element={<DiscoverDetailsPage />} />
          </Route>

          <Route path="offline" element={<OfflinePage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />

          {/* Закрытые страницы (работа сотрудника библиотеки): без входа ProtectedRoute перекинет на /login */}
          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />

            {/* Читатели (вторая сущность): /readers и /readers/:id */}
            <Route path="readers">
              <Route index element={<ReadersPage />} />
              <Route path=":id" element={<ReaderDetailsPage />} />
            </Route>

            {/* Выдачи (бизнес-функция) */}
            <Route path="loans" element={<LoansPage />} />
          </Route>

          {/* * - любой другой адрес = 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default App
