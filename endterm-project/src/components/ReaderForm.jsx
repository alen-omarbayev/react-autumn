import { useState } from 'react'
import { isValidEmail } from '../utils/validation.js'
import { LIBRARY_RULES } from '../services/settings.js'

const emptyReader = { name: '', email: '', phone: '', membership: 'standard' }

// Форма читателя (создание и редактирование) с проверкой полей
function ReaderForm({ title, initialReader = emptyReader, saving, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...emptyReader, ...initialReader })
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const result = {}
    if (form.name.trim().length < 2) result.name = 'Name must be at least 2 characters'
    if (!isValidEmail(form.email.trim())) result.email = 'Enter a valid email'
    if (form.phone && !/^[+\d\s()-]{6,}$/.test(form.phone)) result.phone = 'Phone can contain digits, spaces, + ( ) -'
    return result
  }

  function handleSubmit(e) {
    e.preventDefault()
    const result = validate()
    setErrors(result)
    if (Object.keys(result).length === 0) {
      onSubmit({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), membership: form.membership })
    }
  }

  return (
    <form className="book-form" onSubmit={handleSubmit} noValidate>
      <h3>{title}</h3>
      <div className="form-grid">
        <label>
          Full name *
          <input name="name" value={form.name} onChange={handleChange} aria-invalid={Boolean(errors.name)} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label>
          Email *
          <input type="email" name="email" value={form.email} onChange={handleChange} aria-invalid={Boolean(errors.email)} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label>
          Phone
          <input name="phone" value={form.phone} onChange={handleChange} aria-invalid={Boolean(errors.phone)} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>
        <label>
          Membership
          <select name="membership" value={form.membership} onChange={handleChange}>
            {Object.entries(LIBRARY_RULES.memberships).map(([key, rule]) => (
              <option key={key} value={key}>
                {rule.label} — up to {rule.maxLoans} books, {rule.loanDays} days
              </option>
            ))}
          </select>
        </label>
      </div>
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

export default ReaderForm
