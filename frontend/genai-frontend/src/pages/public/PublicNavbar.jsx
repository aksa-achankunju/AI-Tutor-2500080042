import Brand from '../../components/Brand.jsx'
import './PublicNavbar.css'

function PublicNavbar() {
  return (
    <header className="public-header">
      <nav className="public-navbar" aria-label="Public navigation">
        <Brand />
        <div className="public-nav-links">
          <a href="/#topics">GenAI topics</a>
          <a href="/#about">About</a>
        </div>
        <div className="public-nav-actions">
          <a className="public-admin-link" href="/admin/login">Admin</a>
          <a className="public-login-link" href="/login">Sign in</a>
          <a className="public-cta" href="/register">Create account <span aria-hidden="true">→</span></a>
        </div>
      </nav>
    </header>
  )
}

export default PublicNavbar
