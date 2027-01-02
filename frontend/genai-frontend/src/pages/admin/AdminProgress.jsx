import { useEffect, useState } from 'react'
import { apiRequest, requireRole } from '../../api.js'

const empty = { total_requests: 0, total_input_tokens: 0, total_output_tokens: 0, total_tokens: 0, total_cost_usd: 0 }

function Metric({ label, value }) {
  return <article className="profile-preview-card"><p className="workspace-kicker">{label}</p><h2>{value}</h2></article>
}

export default function AdminProgress() {
  const [summary, setSummary] = useState(empty)
  const [rag, setRag] = useState(empty)
  const [models, setModels] = useState([])
  const [counts, setCounts] = useState({ learners: 0, instructors: 0, courses: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [usage, ragUsage, modelUsage, users, courseResult] = await Promise.all([
        apiRequest('/usage/summary'),
        apiRequest('/usage/document-rag/summary'),
        apiRequest('/usage/document-rag/models'),
        apiRequest('/users/'),
        apiRequest('/courses/'),
      ])
      setSummary({ ...empty, ...usage })
      setRag({ ...empty, ...ragUsage })
      setModels(Array.isArray(modelUsage) ? modelUsage : [])
      setCounts({
        learners: users.filter((item) => item.role === 'learner').length,
        instructors: users.filter((item) => item.role === 'instructor').length,
        courses: (courseResult.courses || []).length,
      })
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { if (requireRole('admin')) load() }, [])
  const number = (value) => Number(value || 0).toLocaleString()
  const money = (value) => '$' + Number(value || 0).toFixed(6)

  return <main className="workspace-page">
    <section className="management-heading"><div><p className="workspace-kicker">REPORTING</p><h1>Platform activity & usage</h1><p>Live metrics from the AI Tutor usage records and course registry.</p></div><button className="secondary-button" onClick={load} disabled={loading} type="button">Refresh</button></section>
    {loading && <p role="status">Loading platform metrics…</p>}
    {error && <p className="form-notice" role="alert">{error}</p>}
    {!loading && !error && <>
      <section className="admin-section-grid">
        <Metric label="Learners" value={number(counts.learners)} />
        <Metric label="Instructors" value={number(counts.instructors)} />
        <Metric label="Courses" value={number(counts.courses)} />
        <Metric label="AI requests" value={number(summary.total_requests)} />
        <Metric label="Total tokens" value={number(summary.total_tokens)} />
        <Metric label="Estimated AI cost" value={money(summary.total_cost_usd)} />
      </section>
      <section className="profile-preview-card"><h2>Document RAG usage</h2><p>Requests: {number(rag.total_requests)} · Tokens: {number(rag.total_tokens)} · Estimated cost: {money(rag.total_cost_usd)}</p></section>
      <section className="learner-table-card"><div className="learner-table-toolbar"><div><h2>Document RAG model usage</h2><p>Usage grouped by the generation model recorded by the backend.</p></div></div>
        {models.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Model</th><th>Requests</th><th>Tokens</th><th>Estimated cost</th></tr></thead><tbody>{models.map((item) => <tr key={item.model}><td>{item.model}</td><td>{number(item.total_requests)}</td><td>{number(item.total_tokens)}</td><td>{money(item.total_cost_usd)}</td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No Document RAG model usage has been recorded.</p>}
      </section>
      <p className="admin-form-help">Costs are estimates based on configured model pricing. A zero value may mean pricing has not been configured.</p>
    </>}
  </main>
}
