import { Link } from 'react-router'

function AboutPage() {
  return (
    <section className="panel page-text">
      <h1>About Library Manager</h1>
      <p>
        <b>Library Manager</b> is my end-term project for the React course. It grew from the "Library Books"
        homeworks (tasks 4–8) into a small library system.
      </p>

      <h2>What you can do</h2>
      <ul>
        <li>Search 120 books with debounce, 6 filters, sorting and page size — everything is saved in the URL</li>
        <li>Open a book page with 12 fields and its loan history</li>
        <li>Manage readers (create, edit, delete) with validation</li>
        <li>Issue a book to a reader and accept the return: copy limits, membership limits, due dates, late fees</li>
        <li>Keep favorite books with personal notes (guest — temporary, signed in — per account)</li>
        <li>See statistics on the Dashboard and jump to the records</li>
        <li>Install the app (PWA) and use it offline</li>
      </ul>

      <h2>Technologies</h2>
      <ul>
        <li>React, React Router (nested routes, lazy pages), Redux Toolkit</li>
        <li>Firebase Authentication</li>
        <li>Fake REST-like API on localStorage (books, readers, loans) + Open Library public API</li>
        <li>Service Worker (cache-first and network-first), manifest, offline page</li>
      </ul>

      <h2>About me</h2>
      <p>My name is Alen Omarbayev. I am a student learning React and frontend development.</p>

      <Link to="/books" className="button primary">
        Go to the catalog
      </Link>
    </section>
  )
}

export default AboutPage
