import Brand from '../../components/Brand.jsx'
import UiIcon from '../../components/UiIcon.jsx'
import { clearSession } from '../../api.js'
import '../../components/RoleNavbar.css'

const learnerLinks = [
  { label: 'Home', path: '/learner', page: 'home', icon: 'home' },
  { label: 'Profile', path: '/learner/profile', page: 'profile', icon: 'user' },
  { label: 'Quizzes', path: '/learner/quizzes', page: 'quizzes', icon: 'book-open' },
  { label: 'Progress', path: '/learner/progress', page: 'progress', icon: 'chart' },
]
function LearnerNavbar({ activePage }) {
  function signOut() { clearSession(); window.location.assign('/login') }
  return <header className="role-header learner-header"><nav className="role-navbar" aria-label="Learner navigation"><Brand /><div className="role-nav-links">{learnerLinks.map((link) => <a aria-current={activePage === link.page ? 'page' : undefined} className={activePage === link.page ? 'active' : ''} href={link.path} key={link.page}><UiIcon name={link.icon} /><span>{link.label}</span></a>)}</div><div className="role-nav-actions"><span className="role-identity"><span className="identity-dot"><UiIcon name="user" size={15} /></span> Learner</span><button className="role-signout" type="button" onClick={signOut} aria-label="Sign out"><UiIcon name="logout" size={16} /><span>Sign out</span></button></div></nav></header>
}
export default LearnerNavbar
