import { useState } from 'react'

const emptyBook = {
  title: '',
  author: '',
  genre: '',
  language: 'English',
  year: '',
  pages: '',
  rating: '',
  copies: 1,
  description: '',
}

// Форма книги - и для создания, и для редактирования. Черновик хранится в локальном состоянии.
function BookForm({ title, initialBook = emptyBook, saving, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...emptyBook, ...initialBook })
  const [formError, setFormError] = useState('')

  // одна функция для всех полей: name поля = ключ в объекте form
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (form.title.trim() === '' || form.author.trim() === '' || form.genre.trim() === '') {
      setFormError('Title, author and genre are required.')
      return
    }
    if (Number(form.rating) < 0 || Number(form.rating) > 5) {
      setFormError('Rating must be from 0 to 5.')
      return
    }
    if (Number(form.copies) < 1) {
      setFormError('There must be at least 1 copy.')
      return
    }
    setFormError('')
    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      genre: form.genre.trim(),
      language: form.language.trim(),
      year: Number(form.year),
      pages: Number(form.pages),
      rating: Number(form.rating),
      copies: Number(form.copies),
      description: form.description.trim(),
      isbn: initialBook.isbn || `978-0-${Date.now().toString().slice(-6)}-0`,
      shelf: initialBook.shelf || `${form.genre.slice(0, 3).toUpperCase()}-NEW`,
    })
  }

  return (
    <form className="book-form" onSubmit={handleSubmit} noValidate>
      <h3>{title}</h3>
      <div className="form-grid">
        <label>
          Title *
          <input name="title" value={form.title} onChange={handleChange} />
        </label>
        <label>
          Author *
          <input name="author" value={form.author} onChange={handleChange} />
        </label>
        <label>
          Genre *
          <input name="genre" value={form.genre} onChange={handleChange} />
        </label>
        <label>
          Language
          <input name="language" value={form.language} onChange={handleChange} />
        </label>
        <label>
          Year
          <input type="number" name="year" value={form.year} onChange={handleChange} />
        </label>
        <label>
          Pages
          <input type="number" min="1" name="pages" value={form.pages} onChange={handleChange} />
        </label>
        <label>
          Rating (0-5)
          <input type="number" step="0.1" name="rating" value={form.rating} onChange={handleChange} />
        </label>
        <label>
          Copies
          <input type="number" min="1" name="copies" value={form.copies} onChange={handleChange} />
        </label>
      </div>
      <label>
        Description
        <textarea rows="3" name="description" value={form.description} onChange={handleChange} />
      </label>

      {formError && <p className="form-error">{formError}</p>}

      <div className="form-buttons">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default BookForm
