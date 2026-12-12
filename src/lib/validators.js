const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validateEmail = (v) => {
  if (!v.trim()) return 'Email is required.'
  if (!EMAIL_RE.test(v.trim())) return 'Enter a valid email address.'
  return ''
}

export const validatePassword = (v) => {
  if (!v) return 'Password is required.'
  if (v.length < 8) return 'Password must be at least 8 characters.'
  return ''
}

export const validateName = (v) => (v.trim().length < 2 ? 'Please enter your name.' : '')

export const validateConfirm = (password, confirm) =>
  confirm !== password ? 'Passwords do not match.' : ''
