import Brand from '../../components/Brand.jsx'
import UiIcon from '../../components/UiIcon.jsx'
import { clearSession } from '../../api.js'
import '../../components/RoleNavbar.css'

const adminLinks = [
  { label: 'Home', path: '/admin', page: 'home', icon: 'home' },
  { label: 'Learners', path: '/admin/learners', page: 'learners', icon: 'users' },
  { label: 'Courses', path: '/admin/courses', page: 'courses', icon: 'book-open' },
  { label: 'Materials', path: '/admin/materials', page: 'materials', icon: 'sparkles' },
  { label: 'Quizzes', path: '/admin/quizzes', page: 'quizzes', icon: 'book-open' },
  { label: 'Progress', path: '/admin/progress', page: 'progress', icon: 'chart' },
  { label: 'Profile', path: '/admin/profile', page: 'profile', icon: 'user' },
]
function AdminNavbar({ activePage }) {
  function signOut() { clearSession(); window.location.assign('/login') }
  return <header className="role-header admin-header"><nav className="role-navbar" aria-label="Administrator navigation"><Brand /><div className="role-nav-links">{adminLinks.map((link) => <a aria-current={activePage === link.page ? 'page' : undefined} className={activePage === link.page ? 'active' : ''} href={link.path} key={link.page}><UiIcon name={link.icon} /><span>{link.label}</span></a>)}</div><div className="role-nav-actions"><span className="role-identity"><span className="identity-dot"><UiIcon name="user" size={15} /></span> Admin</span><button className="role-signout" type="button" onClick={signOut} aria-label="Sign out"><UiIcon name="logout" size={16} /><span>Sign out</span></button></div></nav></header>
}
export default AdminNavbar
