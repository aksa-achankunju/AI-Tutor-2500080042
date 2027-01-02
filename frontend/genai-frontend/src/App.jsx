import { useEffect, useState } from 'react'
import './App.css'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import LoginPage from './pages/public/LoginPage.jsx'
import HomePage from './pages/public/HomePage.jsx'
import RegistrationPage from './pages/public/RegistrationPage.jsx'
import LearnerDashboard from './pages/learner/LearnerDashboard.jsx'

function RequestProgress() {
  const [request, setRequest] = useState({ count: 0, path: '' })
  useEffect(() => {
    const update = (event) => setRequest({ count: event.detail.count, path: event.detail.path })
    window.addEventListener('ai-tutor-request-state', update)
    return () => window.removeEventListener('ai-tutor-request-state', update)
  }, [])
  if (!request.count) return null
  const label = request.path.includes('/documents/upload') ? 'Uploading and processing documents…' : request.path.includes('/courses') ? 'Saving course information…' : request.path.includes('/instructors') ? 'Creating instructor account…' : 'Communicating with the server…'
  return <div className="global-request-progress" role="status" aria-live="polite"><span className="request-spinner" />{label}<span className="global-request-count">{request.count}</span></div>
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/register') {
    return <><RegistrationPage /><RequestProgress /></>
  }

  if (path === '/login') {
    return (
      <>
        <LoginPage initialRole={new URLSearchParams(window.location.search).get('role') === 'admin' ? 'admin' : 'learner'} />
        <RequestProgress />
      </>
    )
  }

  if (path === '/admin/login') {
    return <><LoginPage initialRole="admin" showRoleSwitch={false} /><RequestProgress /></>
  }

  if (path === '/learner' || path.startsWith('/learner/')) {
    const page = path.split('/')[2] || 'home'
    return <><LearnerDashboard page={page} /><RequestProgress /></>
  }

  if (path === '/admin' || path.startsWith('/admin/')) {
    const page = path.split('/')[2] || 'home'
    return <><AdminDashboard page={page} /><RequestProgress /></>
  }

  return <><HomePage /><RequestProgress /></>
}

export default App
