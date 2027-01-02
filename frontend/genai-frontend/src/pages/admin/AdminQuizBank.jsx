import { useEffect, useState } from 'react'
import { apiRequest } from '../../api.js'

const empty = { topic: '', question: '', options: '', correct_option_index: 0, explanation: '', difficulty: 'medium' }

export default function AdminQuizBank() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [questions, setQuestions] = useState([])
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function load(selected = courseId) {
    if (!selected) return
    setBusy(true); setError('')
    try {
      const data = await apiRequest(`/quizzes/questions?course_id=${encodeURIComponent(selected)}&count=100&include_answers=true`)
      setQuestions(data.questions || [])
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  useEffect(() => {
    apiRequest('/courses/').then((data) => {
      const items = data.courses || []
      setCourses(items)
      if (items.length) { setCourseId(items[0].course_id); load(items[0].course_id) }
    }).catch((err) => setError(err.message))
  }, [])

  async function create(event) {
    event.preventDefault()
    setBusy(true); setNotice(''); setError('')
    try {
      const options = form.options.split('\n').map((value) => value.trim()).filter(Boolean)
      await apiRequest('/quizzes/questions', { method: 'POST', body: JSON.stringify({ course_id: courseId, topic: form.topic, question: form.question, options, correct_option_index: Number(form.correct_option_index), explanation: form.explanation, difficulty: form.difficulty }) })
      setNotice('Quiz question added.')
      setForm(empty)
      await load(courseId)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  async function remove(item) {
    if (!window.confirm('Delete this quiz question?')) return
    setBusy(true); setError('')
    try { await apiRequest(`/quizzes/questions/${item.question_id}`, { method: 'DELETE' }); setNotice('Question deleted.'); await load(courseId) }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return <main className="workspace-page">
    <section className="simple-workspace-heading"><p className="workspace-kicker">ASSESSMENT MANAGEMENT</p><h1>Quiz question bank</h1><p>Create and manage course questions. Correct answers and explanations are available only to authorized course staff.</p></section>
    {notice && <p className="crud-notice" role="status">{notice}</p>}{error && <p className="form-notice" role="alert">{error}</p>}
    <section className="profile-preview-card"><h2>Course question bank</h2><label className="field"><span>Course</span><select value={courseId} onChange={(e) => { setCourseId(e.target.value); load(e.target.value) }}>{courses.map((course) => <option key={course.course_id} value={course.course_id}>{course.title}</option>)}</select></label>
      <form className="crud-form" onSubmit={create}>
        <label className="field"><span>Topic</span><input required minLength="2" maxLength="160" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} /></label>
        <label className="field"><span>Question</span><textarea required minLength="5" maxLength="3000" rows="3" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></label>
        <label className="field"><span>Options (one per line, 2–6 options)</span><textarea required rows="5" value={form.options} onChange={(e) => setForm({ ...form, options: e.target.value })} /></label>
        <label className="field"><span>Correct option index (starts at 0)</span><input required type="number" min="0" max="5" value={form.correct_option_index} onChange={(e) => setForm({ ...form, correct_option_index: e.target.value })} /></label>
        <label className="field"><span>Explanation</span><textarea rows="2" maxLength="3000" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} /></label>
        <label className="field"><span>Difficulty</span><select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        <button className="submit-button" type="submit" disabled={busy || !courseId}>Add question</button>
      </form>
    </section>
    <section className="learner-table-card"><div className="learner-table-toolbar"><div><h2>Questions <span>{questions.length}</span></h2><p>Refresh the list after course changes.</p></div><button className="secondary-button" type="button" disabled={busy} onClick={() => load()}>Refresh</button></div>
      {questions.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Topic / Question</th><th>Difficulty</th><th>Correct option</th><th>Status</th><th>Action</th></tr></thead><tbody>{questions.map((item) => <tr key={item.question_id}><td><strong>{item.topic}</strong><br />{item.question}</td><td>{item.difficulty}</td><td>{item.options[item.correct_option_index]}</td><td>{item.is_active ? 'Active' : 'Inactive'}</td><td><button className="danger-button" type="button" disabled={busy} onClick={() => remove(item)}>Delete</button></td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No questions found for this course.</p>}
    </section>
  </main>
}
