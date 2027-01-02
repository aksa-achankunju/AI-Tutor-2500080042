import { useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { apiRequest, saveSession } from '../../api.js'

function LoginPage({ initialRole = 'learner', showRoleSwitch = true }) {
  const [role, setRole] = useState(initialRole)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const isAdmin = role === 'admin'
  const registrationComplete = new URLSearchParams(window.location.search).has('registered')

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: String(form.get('username')).trim(),
          password: form.get('password'),
        }),
      })
      if (isAdmin && result.user.role !== 'admin') throw new Error('This account does not have administrator access.')
      if (!isAdmin && result.user.role === 'admin') throw new Error('Please use the administrator sign-in page.')
      saveSession(result)
      window.location.assign(result.user.role === 'admin' ? '/admin' : '/learner')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      {showRoleSwitch && (
        <div className="role-switch" aria-label="Choose sign-in role">
          <button className={!isAdmin ? 'role-option active' : 'role-option'} type="button" aria-pressed={!isAdmin} onClick={() => { setRole('learner'); setNotice('') }}>Learner</button>
          <button className={isAdmin ? 'role-option active' : 'role-option'} type="button" aria-pressed={isAdmin} onClick={() => { setRole('admin'); setNotice('') }}>Administrator</button>
        </div>
      )}
      <div className="form-heading">
        <p className="form-kicker">{isAdmin ? 'ADMIN PORTAL' : 'GENERATIVE AI LEARNING'}</p>
        <h2>{isAdmin ? 'Administrator sign in' : 'Welcome back'}</h2>
        <p className="form-subtitle">{isAdmin ? 'Sign in to manage the AI Tutor platform.' : 'Sign in to continue your learning journey.'}</p>
      </div>
      <div className="mode-switch" aria-label="Account action">
        <a className="mode-option selected" href="/login" aria-current="page">Sign in</a>
        {!isAdmin && <a className="mode-option" href="/register">Create account</a>}
      </div>
      {registrationComplete && !isAdmin && <p className="form-notice registration-success" role="status">Registration complete. Sign in with your username and password.</p>}
      <form className="auth-form login-form" onSubmit={handleSubmit}>
        <label className="field"><span>Username</span><input autoComplete="username" name="username" placeholder="Your username" required /></label>
        <label className="field"><span>Password</span><input autoComplete="current-password" minLength={8} name="password" placeholder="Your password" required type="password" /></label>
        {notice && <p className="form-notice" role="alert">{notice}</p>}
        <button className="submit-button" disabled={loading} type="submit">{loading ? 'Signing in…' : isAdmin ? 'Continue to admin' : 'Continue to learner space'} <span aria-hidden="true">→</span></button>
      </form>
      <p className="form-footnote">Your account is authenticated by the AI Tutor backend.</p>
    </AuthLayout>
  )
}
export default LoginPage
