import { Link } from 'react-router'
import booksImage from '../assets/books.svg'
import { useAuth } from '../context/AuthContext.jsx'

function HomePage() {
  const { user } = useAuth()

  return (
    <section className="hero">
      <div className="hero-text">
        <h1>Library Manager</h1>
        <p>
          A small library system. Search a catalog of 120 books with filters, keep your favorite books,
          and — as library staff — manage readers, issue books, accept returns and track overdue loans and fines.
        </p>
        {user ? (
          <p className="info">Signed in as {user.email}. Staff tools: Readers, Loans, Dashboard.</p>
        ) : (
          <p className="info">You are a guest: you can browse the catalog and keep temporary favorites. Log in to manage the library.</p>
        )}

        <div className="hero-links">
          <Link to="/books" className="button primary">
            Browse books
          </Link>
          {user ? (
            <>
              <Link to="/loans" className="button">
                Loans
              </Link>
              <Link to="/dashboard" className="button">
                Dashboard
              </Link>
            </>
          ) : (
            <Link to="/login" className="button">
              Staff login
            </Link>
          )}
          <Link to="/about" className="button">
            About
          </Link>
        </div>
      </div>

      <img src={booksImage} alt="Books on a shelf" className="hero-image" />
    </section>
  )
}

export default HomePage
