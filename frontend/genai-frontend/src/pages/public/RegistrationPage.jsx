import { useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { apiRequest } from '../../api.js'

function RegistrationPage() {
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: String(form.get('full_name')).trim(),
          gender: form.get('gender'),
          location: String(form.get('location') || '').trim(),
          email: String(form.get('email')).trim(),
          username: String(form.get('username')).trim(),
          password: form.get('password'),
          contact_number: String(form.get('contact_number') || '').trim(),
        }),
      })
      window.location.assign('/login?registered=1')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="form-heading">
        <p className="form-kicker">LEARNER ACCOUNT</p>
        <h2>Create your account</h2>
        <p className="form-subtitle">Register to access your AI Tutor learning workspace.</p>
      </div>
      <div className="mode-switch" aria-label="Account action">
        <a className="mode-option" href="/login">Sign in</a>
        <a className="mode-option selected" href="/register" aria-current="page">Create account</a>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="registration-grid">
          <label className="field"><span>Full name</span><input autoComplete="name" name="full_name" placeholder="Your name" minLength={3} maxLength={100} required /></label>
          <label className="field"><span>Gender</span><select autoComplete="sex" name="gender" defaultValue="" required><option value="" disabled>Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Others">Others</option></select></label>
          <label className="field"><span>Username</span><input autoComplete="username" minLength={3} maxLength={50} name="username" placeholder="Choose a username" required /></label>
        </div>
        <label className="field"><span>Email address</span><input autoComplete="email" name="email" placeholder="you@example.com" maxLength={254} required type="email" /></label>
        <label className="field"><span>Password</span><input autoComplete="new-password" minLength={8} maxLength={128} name="password" placeholder="At least 8 characters" required type="password" /></label>
        <label className="field"><span>Contact number <small className="field-hint">optional</small></span><input autoComplete="tel" name="contact_number" type="tel" maxLength={20} placeholder="Your contact number" /></label>
        <label className="field"><span>Location <small className="field-hint">optional</small></span><input autoComplete="address-level2" name="location" maxLength={150} placeholder="City, country" /></label>
        {notice && <p className="form-notice" role="alert">{notice}</p>}
        <button className="submit-button" disabled={loading} type="submit">{loading ? 'Creating account…' : 'Create account'} <span aria-hidden="true">→</span></button>
      </form>
      <p className="form-footnote">Public registration creates a learner account. Instructor and administrator accounts are created or assigned by an administrator.</p>
    </AuthLayout>
  )
}
export default RegistrationPage
