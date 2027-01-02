import { useEffect } from 'react'
import { requireRole } from '../../api.js'
import AdminNavbar from './AdminNavbar.jsx'
import LearnerManagement from './LearnerManagement.jsx'
import MaterialsManagement from './MaterialsManagement.jsx'
import AdminCourses from './AdminCourses.jsx'
import UiIcon from '../../components/UiIcon.jsx'
import AdminProgress from './AdminProgress.jsx'
import AdminProfile from './AdminProfile.jsx'
import AdminQuizBank from './AdminQuizBank.jsx'

const adminSections = [
  {
    icon: 'users',
    title: 'Learner accounts',
    description: 'Create, view, update, and remove learner profiles.',
    path: '/admin/learners',
    action: 'Manage learners',
  },
  {
    icon: 'book-open',
    title: 'Quiz question bank',
    description: 'Create and maintain course-aware assessment questions.',
    path: '/admin/quizzes',
    action: 'Manage quizzes',
  },
  {
    icon: 'book-open',
    title: 'Courses & instructors',
    description: 'Create courses, assign instructors and manage availability.',
    path: '/admin/courses',
    action: 'Manage courses',
  },
  {
    icon: 'sparkles',
    title: 'Learning materials',
    description: 'Upload and manage the documents used by course RAG.',
    path: '/admin/materials',
    action: 'Manage materials',
  },
  {
    icon: 'chart',
    title: 'Learning progress',
    description: 'Review live learner, course, token and estimated cost metrics.',
    path: '/admin/progress',
    action: 'View progress',
  },
]

function AdminHome() {
  return (
    <main className="workspace-page admin-workspace">
      <section className="admin-welcome">
        <div>
          <p className="workspace-kicker">ADMINISTRATOR WORKSPACE</p>
          <h1>Manage the learning experience.</h1>
          <p>
            Organize GenAI learning content and support your learner
            community from one workspace.
          </p>
        </div>
        <div className="admin-preview-badge">
          <span className="admin-preview-icon">A</span>
          <span>
            <strong>Admin preview</strong>
            <small>Backend-connected workspace</small>
          </span>
        </div>
      </section>

      <div className="admin-connection-note" role="status">
        Learner accounts, courses, materials, quizzes and usage reporting are connected to the backend.
      </div>

      <section className="admin-section-grid">
        {adminSections.map((section, index) => (
          <article className="admin-section-card" key={section.title}>
            <div className="admin-section-top">
              <span className="admin-section-icon"><UiIcon name={section.icon} /></span>
              <span className="admin-section-number">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            <a href={section.path}>{section.action} <span aria-hidden="true">→</span></a>
          </article>
        ))}
      </section>
    </main>
  )
}

function AdminDashboard({ page = 'home' }) {
  useEffect(() => { requireRole('admin') }, [])
  const content = {
    home: <AdminHome />,
    learners: <LearnerManagement />,
    courses: <AdminCourses />,
    materials: <MaterialsManagement />,
    quizzes: <AdminQuizBank />,
    progress: <AdminProgress />,
    profile: <AdminProfile />,
  }[page] || <AdminHome />

  return (
    <>
      <AdminNavbar activePage={page} />
      {content}
    </>
  )
}

export default AdminDashboard
