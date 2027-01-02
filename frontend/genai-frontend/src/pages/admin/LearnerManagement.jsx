import { useEffect, useState } from 'react'
import UiIcon from '../../components/UiIcon.jsx'
import { apiRequest, requireRole } from '../../api.js'

function LearnerManagement() {
  const [learners, setLearners] = useState([])
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadLearners() {
    setLoading(true)
    try {
      const users = await apiRequest('/users/')
      setLearners(users.filter((user) => user.role === 'learner'))
      setNotice('')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (requireRole('admin')) loadLearners() }, [])

  async function toggleStatus(user) {
    try {
      await apiRequest(`/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: !user.is_active }),
      })
      await loadLearners()
      setNotice(`${user.full_name} account updated.`)
    } catch (error) { setNotice(error.message) }
  }

  async function deleteUser(user) {
    if (!window.confirm(`Permanently delete ${user.full_name}'s account?`)) return
    try {
      await apiRequest(`/users/${user.id}`, { method: 'DELETE' })
      await loadLearners()
      setNotice('Learner account deleted.')
    } catch (error) { setNotice(error.message) }
  }

  const query = search.trim().toLowerCase()
  const visible = learners.filter((user) => [user.full_name, user.username, user.email].some((value) => (value || '').toLowerCase().includes(query)))

  return (
    <main className="workspace-page admin-learners-page">
      <section className="management-heading">
        <div><p className="workspace-kicker">ADMINISTRATION</p><h1>Learner accounts</h1><p>Live learner records retrieved from the backend.</p></div>
        <button className="secondary-button" type="button" onClick={loadLearners}><UiIcon name="refresh" size={16} /> Refresh</button>
      </section>
      <section className="learner-table-card">
        <div className="learner-table-toolbar"><div><h2>Registered learners <span>{learners.length}</span></h2><p>Activate, deactivate or remove learner accounts.</p></div><label className="learner-search"><UiIcon name="search" size={16} /><span className="sr-only">Search learners</span><input type="search" placeholder="Search learners…" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
        {notice && <p className="crud-notice" role="status">{notice}</p>}
        {loading ? <p className="crud-preview-note">Loading learner accounts…</p> : visible.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Learner</th><th>Email</th><th>Username</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map((user) => <tr key={user.id}><td><strong>{user.full_name}</strong></td><td>{user.email}</td><td>@{user.username}</td><td><span className="account-type-chip">{user.is_active ? 'Active' : 'Inactive'}</span></td><td><div className="row-actions"><button className="icon-action" type="button" title={user.is_active ? 'Deactivate' : 'Activate'} aria-label={user.is_active ? `Deactivate ${user.full_name}` : `Activate ${user.full_name}`} onClick={() => toggleStatus(user)}><UiIcon name="edit" /></button><button className="icon-action delete-action" type="button" title="Delete" aria-label={`Delete ${user.full_name}`} onClick={() => deleteUser(user)}><UiIcon name="trash" /></button></div></td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No learner accounts found.</p>}
      </section>
    </main>
  )
}
export default LearnerManagement
