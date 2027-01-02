import { useEffect, useState } from 'react'
import LearnerNavbar from './LearnerNavbar.jsx'
import LearnerQuiz from './LearnerQuiz.jsx'
import { apiRequest, clearSession, getCurrentUser, requireRole } from '../../api.js'

function LearnerDashboard({ page = 'home' }) {
  const [user, setUser] = useState(getCurrentUser())
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState(null)
  const [usageRecords, setUsageRecords] = useState([])

  useEffect(() => {
    const authenticated = requireRole('learner')
    if (!authenticated) return
    setUser(authenticated)
    apiRequest('/courses/').then((result) => {
      const available = result.courses || []
      setCourses(available)
      if (available.length) setCourseId(available[0].course_id)
    }).catch((err) => setError(err.message))
    apiRequest('/users/me').then(setProfile).catch((err) => setError(err.message))
    if (page === 'progress') {
      apiRequest(`/usage/user/${authenticated.id}`).then(setUsageRecords).catch((err) => setError(err.message))
    }
  }, [])

  async function askTutor(event) {
    event.preventDefault()
    if (!question.trim() || !courseId) return
    const prompt = question.trim()
    setQuestion('')
    setMessages((items) => [...items, { role: 'user', text: prompt }])
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest('/chat/ask', {
        method: 'POST',
        body: JSON.stringify({ user_id: user?.id, conversation_id: conversationId, question: prompt, course_id: courseId, prompt_mode: 'zero_shot', response_format: 'text' }),
      })
      setConversationId(result.conversation_id)
      setMessages((items) => [...items, { role: 'assistant', text: result.answer }])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function signOut() {
    clearSession()
    window.location.assign('/login')
  }

  const totalTokens = usageRecords.reduce((sum, item) => sum + Number(item.total_tokens || 0), 0)
  const totalCost = usageRecords.reduce((sum, item) => sum + Number(item.total_cost_usd || 0), 0)

  return (
    <>
      <LearnerNavbar activePage={page} />
      <main className="workspace-page learner-workspace">
        <section className="workspace-hero">
          <div>
            <p className="workspace-kicker">LEARNER WORKSPACE</p>
            <h1>{page === 'home' ? `Welcome, ${user?.full_name || 'Learner'}.` : page === 'profile' ? 'Your profile' : page === 'progress' ? 'Your learning progress' : page === 'quizzes' ? 'Course quizzes' : 'Your AI Tutor workspace'}</h1>
            <p>Choose an enrolled course and ask the AI Tutor questions, explore concepts and work through examples.</p>
            <button className="secondary-button" type="button" onClick={signOut}>Sign out</button>
          </div>
          <div className="workspace-orbit" aria-hidden="true"><span className="orbit-label orbit-label-one">LLM</span><span className="orbit-label orbit-label-two">PROMPT</span><span className="orbit-label orbit-label-three">RAG</span><span className="orbit-center">AI</span></div>
        </section>

        {page === 'profile' ? (
          <section className="profile-preview-card">
            <h2>Account details</h2>
            <dl className="profile-preview-details">
              <div><dt>Full name</dt><dd>{profile?.full_name || 'Loading…'}</dd></div>
              <div><dt>Username</dt><dd>{profile?.username || '—'}</dd></div>
              <div><dt>Email</dt><dd>{profile?.email || '—'}</dd></div>
              <div><dt>Role</dt><dd>{profile?.role || 'Learner'}</dd></div>
              <div><dt>Location</dt><dd>{profile?.location || 'Not provided'}</dd></div>
            </dl>
          </section>
        ) : page === 'quizzes' ? (
          <LearnerQuiz />
        ) : page === 'progress' ? (
          <>
            {error && <p className="form-notice" role="alert">{error}</p>}
            <section className="profile-preview-card">
              <h2>Your AI Tutor activity</h2>
              <p>Usage metrics are calculated from your recorded AI Tutor requests.</p>
              <div className="admin-section-grid">
                <article className="profile-preview-card"><p className="workspace-kicker">AI REQUESTS</p><h2>{usageRecords.length.toLocaleString()}</h2></article>
                <article className="profile-preview-card"><p className="workspace-kicker">TOTAL TOKENS</p><h2>{totalTokens.toLocaleString()}</h2></article>
                <article className="profile-preview-card"><p className="workspace-kicker">ESTIMATED COST</p><h2>{'$'}{totalCost.toFixed(6)}</h2></article>
              </div>
            </section>
            <section className="learner-table-card">
              <div className="learner-table-toolbar"><div><h2>Recent AI Tutor usage</h2><p>Model and token details for your requests.</p></div></div>
              {usageRecords.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Model</th><th>Input tokens</th><th>Output tokens</th><th>Total tokens</th></tr></thead><tbody>{usageRecords.map((item, index) => <tr key={item.conversation_id + index}><td>{item.model}</td><td>{Number(item.input_tokens || 0).toLocaleString()}</td><td>{Number(item.output_tokens || 0).toLocaleString()}</td><td>{Number(item.total_tokens || 0).toLocaleString()}</td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No AI Tutor usage has been recorded yet.</p>}
            </section>
          </>
        ) : (
          <>
            <section className="workspace-section">
              <div className="workspace-section-heading"><div><p className="workspace-kicker">YOUR COURSES</p><h2>Choose a course</h2></div><span className="workspace-preview-tag">{courses.length} available</span></div>
              {error && <p className="form-notice" role="alert">{error}</p>}
              {courses.length ? <div className="learner-topic-grid">{courses.map((course) => <button className={courseId === course.course_id ? 'learner-topic-card selected-course' : 'learner-topic-card'} key={course.course_id} type="button" onClick={() => { setCourseId(course.course_id); setMessages([]); setConversationId(null) }}><span className="learner-topic-label">COURSE</span><h3>{course.title}</h3><p>{course.description || 'Course workspace'}</p><span className="topic-coming-soon">{courseId === course.course_id ? 'Selected' : 'Select course'}</span></button>)}</div> : <p className="crud-preview-note">No courses are currently assigned to your account. Ask an administrator to enroll you in a course.</p>}
            </section>
            <section className="workspace-section tutor-chat-panel">
              <div className="workspace-section-heading"><div><p className="workspace-kicker">AI TUTOR</p><h2>Ask a question</h2></div></div>
              <div className="tutor-messages" aria-live="polite">
                {!messages.length && <p className="chat-empty">Your conversation will appear here. Ask a course-related question to get started.</p>}
                {messages.map((message, index) => <article className={message.role === 'user' ? 'tutor-message user-message' : 'tutor-message assistant-message'} key={index}><strong>{message.role === 'user' ? 'You' : 'AI Tutor'}</strong><p>{message.text}</p></article>)}
                {loading && <p className="chat-empty">AI Tutor is preparing a response…</p>}
              </div>
              <form className="tutor-compose" onSubmit={askTutor}>
                <label className="sr-only" htmlFor="tutor-question">Your question</label>
                <textarea id="tutor-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={courseId ? 'Ask about a concept, example or problem…' : 'Select an enrolled course first'} rows={3} required />
                <button className="submit-button" type="submit" disabled={loading || !question.trim() || !courseId}>{loading ? 'Thinking…' : 'Ask AI Tutor'} <span aria-hidden="true">→</span></button>
              </form>
            </section>
          </>
        )}
      </main>
    </>
  )
}

export default LearnerDashboard
