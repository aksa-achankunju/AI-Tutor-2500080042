import { useEffect, useState } from 'react'
import { apiRequest, requireRole } from '../../api.js'

export default function AdminProfile() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!requireRole('admin')) return
    apiRequest('/users/me').then(setProfile).catch((err) => setError(err.message))
  }, [])
  return <main className="workspace-page">
    <section className="simple-workspace-heading"><p className="workspace-kicker">ADMIN PROFILE</p><h1>Administrator profile</h1><p>Account details retrieved from the authenticated backend session.</p></section>
    {error && <p className="form-notice" role="alert">{error}</p>}
    <section className="profile-preview-card"><h2>Account details</h2>
      {profile ? <dl className="profile-preview-details">
        <div><dt>Full name</dt><dd>{profile.full_name}</dd></div>
        <div><dt>Username</dt><dd>{profile.username}</dd></div>
        <div><dt>Email</dt><dd>{profile.email}</dd></div>
        <div><dt>Role</dt><dd>{profile.role}</dd></div>
        <div><dt>Gender</dt><dd>{profile.gender || '—'}</dd></div>
        <div><dt>Location</dt><dd>{profile.location || '—'}</dd></div>
        <div><dt>Contact number</dt><dd>{profile.contact_number || '—'}</dd></div>
        <div><dt>Account status</dt><dd>{profile.is_active ? 'Active' : 'Inactive'}</dd></div>
      </dl> : !error ? <p>Loading profile…</p> : null}
    </section>
  </main>
}
