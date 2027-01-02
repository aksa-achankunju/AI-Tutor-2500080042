import { useEffect, useState } from 'react'
import { apiRequest, requireRole } from '../../api.js'

const emptyInstructor = { full_name: '', gender: '', location: '', email: '', username: '', password: '', contact_number: '' }

function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [instructors, setInstructors] = useState([])
  const [instructor, setInstructor] = useState(emptyInstructor)
  const [course, setCourse] = useState({ title: '', description: '', instructor_id: '' })
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function load() {
    setBusy('Loading instructors and courses…')
    setError('')
    try {
      const [users, courseResult] = await Promise.all([apiRequest('/users/'), apiRequest('/courses/')])
      const available = users.filter((user) => user.role === 'instructor')
      setInstructors(available)
      setCourses(courseResult.courses || [])
      setCourse((current) => ({ ...current, instructor_id: current.instructor_id || available[0]?.id || '' }))
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }

  useEffect(() => { if (requireRole('admin')) load() }, [])

  async function createInstructor(event) {
    event.preventDefault()
    setBusy('Creating instructor account…')
    setNotice('')
    setError('')
    try {
      const created = await apiRequest('/users/instructors', { method: 'POST', body: JSON.stringify(instructor) })
      setNotice(`Instructor account created for ${created.full_name}.`)
      setInstructor(emptyInstructor)
      await load()
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }

  async function createCourse(event) {
    event.preventDefault()
    setBusy('Creating course…')
    setNotice('')
    setError('')
    try {
      const created = await apiRequest('/courses/', {
        method: 'POST',
        body: JSON.stringify({ title: course.title, description: course.description })
      })
      await apiRequest(`/courses/${created.course_id}/instructors`, {
        method: 'POST',
        body: JSON.stringify({ instructor_ids: [course.instructor_id] })
      })
      setNotice(`Course “${created.title}” created and assigned successfully.`)
      setCourse({ title: '', description: '', instructor_id: course.instructor_id })
      await load()
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }

  return <main className="workspace-page">
    <section className="simple-workspace-heading"><p className="workspace-kicker">ACADEMIC ADMINISTRATION</p><h1>Instructors & courses</h1><p>Create instructor accounts, create courses and assign each course to an active instructor.</p></section>
    {busy && <div className="request-progress" role="status"><span className="request-spinner" />{busy}</div>}
    {notice && <p className="crud-notice" role="status">{notice}</p>}
    {error && <p className="form-notice" role="alert">{error}</p>}
    <section className="profile-preview-card course-admin-card">
      <h2>Create instructor account</h2>
      <p className="admin-form-help">Only administrators can create instructor accounts. The account is activated immediately.</p>
      <form className="crud-form" onSubmit={createInstructor}>
        <label className="field"><span>Full name</span><input required minLength="3" maxLength="100" value={instructor.full_name} onChange={e=>setInstructor({...instructor,full_name:e.target.value})}/></label>
        <label className="field"><span>Gender</span><select required value={instructor.gender} onChange={e=>setInstructor({...instructor,gender:e.target.value})}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Others</option></select></label>
        <label className="field"><span>Email</span><input required type="email" maxLength="254" value={instructor.email} onChange={e=>setInstructor({...instructor,email:e.target.value})}/></label>
        <label className="field"><span>Username</span><input required minLength="3" maxLength="50" value={instructor.username} onChange={e=>setInstructor({...instructor,username:e.target.value})}/></label>
        <label className="field"><span>Temporary password</span><input required type="password" minLength="8" maxLength="128" value={instructor.password} onChange={e=>setInstructor({...instructor,password:e.target.value})}/></label>
        <label className="field"><span>Contact number</span><input maxLength="20" value={instructor.contact_number} onChange={e=>setInstructor({...instructor,contact_number:e.target.value})}/></label>
        <label className="field"><span>Location</span><input maxLength="150" value={instructor.location} onChange={e=>setInstructor({...instructor,location:e.target.value})}/></label>
        <div className="crud-dialog-actions"><button className="submit-button" disabled={!!busy} type="submit">Create instructor</button></div>
      </form>
    </section>
    <section className="profile-preview-card course-admin-card">
      <h2>Create course</h2>
      <p className="admin-form-help">Choose an active instructor to own the course. Learners can be enrolled separately.</p>
      {!instructors.length ? <p className="crud-preview-note">Create an instructor account before creating a course.</p> : <form className="crud-form" onSubmit={createCourse}>
        <label className="field"><span>Course title</span><input required minLength="3" maxLength="160" value={course.title} onChange={e=>setCourse({...course,title:e.target.value})}/></label>
        <label className="field"><span>Instructor</span><select required value={course.instructor_id} onChange={e=>setCourse({...course,instructor_id:e.target.value})}>{instructors.filter(x=>x.is_active).map(x=><option key={x.id} value={x.id}>{x.full_name} ({x.email})</option>)}</select></label>
        <label className="field course-description-field"><span>Description</span><textarea maxLength="2000" rows="3" value={course.description} onChange={e=>setCourse({...course,description:e.target.value})}/></label>
        <div className="crud-dialog-actions"><button className="submit-button" disabled={!!busy || !instructors.some(x=>x.id===course.instructor_id && x.is_active)} type="submit">Create course</button></div>
      </form>}
    </section>
    <section className="learner-table-card course-admin-card"><div className="learner-table-toolbar"><div><h2>Courses <span>{courses.length}</span></h2><p>Course assignment and availability.</p></div><button className="secondary-button" type="button" onClick={load} disabled={!!busy}>Refresh</button></div>
      {courses.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Course</th><th>Instructor</th><th>Learners</th><th>Status</th></tr></thead><tbody>{courses.map(item=><tr key={item.course_id}><td><strong>{item.title}</strong></td><td>{instructors.find(x=>x.id===item.instructor_id)?.full_name || 'Instructor record unavailable'}</td><td>{item.enrolled_learner_ids?.length || 0}</td><td>{item.is_active ? 'Active' : 'Inactive'}</td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No courses created yet.</p>}
    </section>
  </main>
}
export default AdminCourses
