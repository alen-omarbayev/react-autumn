// Проверки форм. Одни и те же правила для Signup, читателей и книг.

export function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email)
}

// Пароль: минимум 8 символов, хотя бы одна цифра и один спецсимвол
export function getPasswordErrors(password) {
  const errors = []
  if (password.length < 8) errors.push('at least 8 characters')
  if (!/\d/.test(password)) errors.push('one number')
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('one special character (!@#$...)')
  return errors
}
