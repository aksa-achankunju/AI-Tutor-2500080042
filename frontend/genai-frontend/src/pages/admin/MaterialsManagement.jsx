import { useEffect, useState } from 'react'
import { apiRequest, requireRole } from '../../api.js'

function MaterialsManagement() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [documents, setDocuments] = useState([])
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function load() {
    try {
      const [courseResult, documentResult] = await Promise.all([
        apiRequest('/courses/'),
        apiRequest('/documents/'),
      ])
      const available = courseResult.courses || []
      setCourses(available)
      if (!courseId && available.length) setCourseId(available[0].course_id)
      setDocuments(documentResult.documents || [])
    } catch (error) { setNotice(error.message) }
  }

  useEffect(() => { if (requireRole('admin')) load() }, [])

  async function upload(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    if (!courseId || !files.length) return
    const body = new FormData()
    body.append('course_id', courseId)
    files.forEach((file) => body.append('files', file))
    setBusy(true)
    setNotice('')
    try {
      const result = await apiRequest('/documents/upload', { method: 'POST', body })
      setNotice(result.message || 'Upload request completed.')
      setFiles([])
      formElement.reset()
      await load()
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }

  async function remove(documentId) {
    if (!window.confirm('Delete this document and its indexed RAG content?')) return
    try {
      await apiRequest(`/documents/${documentId}`, { method: 'DELETE' })
      setNotice('Document deleted.')
      await load()
    } catch (error) { setNotice(error.message) }
  }

  return (
    <main className="workspace-page">
      <section className="simple-workspace-heading"><p className="workspace-kicker">COURSE KNOWLEDGE BASE</p><h1>Learning materials</h1><p>Upload course documents for retrieval-augmented generation. Supported formats: PDF, DOCX, TXT, CSV and XLSX.</p></section>
      <section className="profile-preview-card">
        <h2>Upload documents</h2>
        {!courses.length ? <p>No courses are available. Create a course and assign it before uploading materials.</p> : <form className="crud-form" onSubmit={upload}>
          <label className="field"><span>Course</span><select value={courseId} onChange={(event) => setCourseId(event.target.value)} required>{courses.map((course) => <option key={course.course_id} value={course.course_id}>{course.title}</option>)}</select></label>
          <label className="field"><span>Documents (up to 5 files, 20 MB each)</span><input type="file" multiple accept=".pdf,.docx,.txt,.csv,.xlsx" onChange={(event) => setFiles(Array.from(event.target.files || []))} required /></label>
          <button className="submit-button" type="submit" disabled={busy || !files.length}>{busy ? 'Uploading…' : 'Upload and index documents'}</button>
        </form>}
        {notice && <p className="crud-notice" role="status">{notice}</p>}
      </section>
      <section className="learner-table-card"><div className="learner-table-toolbar"><div><h2>Uploaded documents <span>{documents.length}</span></h2><p>Processing status and available course materials.</p></div><button className="secondary-button" type="button" onClick={load}>Refresh</button></div>
        {documents.length ? <div className="learner-table-scroll"><table className="learner-table"><thead><tr><th>Filename</th><th>Type</th><th>Chunks</th><th>Status</th><th>Action</th></tr></thead><tbody>{documents.map((doc) => <tr key={doc.document_id}><td>{doc.filename}</td><td>{doc.file_type || '—'}</td><td>{doc.total_chunks ?? 0}</td><td>{doc.status}</td><td><button className="danger-button" type="button" onClick={() => remove(doc.document_id)}>Delete</button></td></tr>)}</tbody></table></div> : <p className="crud-preview-note">No uploaded documents are available.</p>}
      </section>
    </main>
  )
}
export default MaterialsManagement
