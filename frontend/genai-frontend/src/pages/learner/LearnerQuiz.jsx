import { useEffect, useState } from 'react'
import { apiRequest } from '../../api.js'

export default function LearnerQuiz() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [count, setCount] = useState(5)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/courses/').then((data) => {
      const items = data.courses || []
      setCourses(items)
      if (items.length) setCourseId(items[0].course_id)
    }).catch((err) => setError(err.message))
  }, [])

  async function startQuiz(event) {
    event.preventDefault()
    setBusy(true); setError(''); setResult(null); setAnswers({})
    try {
      const data = await apiRequest('/quizzes/retrieve', { method: 'POST', body: JSON.stringify({ course_id: courseId, topic: topic.trim() || null, difficulty: difficulty || null, count: Number(count) }) })
      setQuestions(data.questions || [])
      if (!data.questions?.length) setError('No active questions match these filters. Ask your instructor to add questions.')
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  async function submitQuiz() {
    setBusy(true); setError('')
    try {
      const data = await apiRequest('/quizzes/submit', { method: 'POST', body: JSON.stringify({ course_id: courseId, answers }) })
      setResult(data)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return <main className="workspace-page">
    <section className="simple-workspace-heading"><p className="workspace-kicker">PRACTICE & ASSESSMENT</p><h1>Course quizzes</h1><p>Retrieve practice questions from your enrolled course and receive feedback after submitting your answers.</p></section>
    <section className="profile-preview-card">
      <form className="crud-form" onSubmit={startQuiz}>
        <label className="field"><span>Course</span><select required value={courseId} onChange={(e) => setCourseId(e.target.value)}>{courses.map((course) => <option key={course.course_id} value={course.course_id}>{course.title}</option>)}</select></label>
        <label className="field"><span>Topic (optional)</span><input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Arrays, Stack, Binary Search" /></label>
        <label className="field"><span>Difficulty</span><select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="">Any difficulty</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        <label className="field"><span>Number of questions</span><select value={count} onChange={(e) => setCount(e.target.value)}>{[5,10,15,20,30].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <button className="submit-button" type="submit" disabled={busy || !courseId}>{busy ? 'Loading quiz…' : 'Retrieve questions'}</button>
      </form>
    </section>
    {error && <p className="form-notice" role="alert">{error}</p>}
    {questions.length > 0 && <section className="learner-table-card">
      <div className="learner-table-toolbar"><div><h2>Practice questions</h2><p>{questions.length} questions · answers are hidden until submission</p></div></div>
      {questions.map((question, index) => <article className="profile-preview-card" key={question.question_id}>
        <p className="workspace-kicker">{question.topic} · {question.difficulty}</p><h3>{index + 1}. {question.question}</h3>
        {question.options.map((option, optionIndex) => <label className="field" key={optionIndex}><span><input type="radio" name={question.question_id} checked={answers[question.question_id] === optionIndex} disabled={!!result} onChange={() => setAnswers((old) => ({ ...old, [question.question_id]: optionIndex }))} /> {option}</span></label>)}
      </article>)}
      {!result ? <button className="submit-button" disabled={busy || Object.keys(answers).length !== questions.length} onClick={submitQuiz} type="button">Submit answers ({Object.keys(answers).length}/{questions.length})</button> : <section className="profile-preview-card"><h2>Score: {result.correct_answers}/{result.total_questions} ({result.score_percentage}%)</h2>{result.results.map((item, index) => <p key={item.question_id}>Question {index + 1}: {item.is_correct ? 'Correct' : 'Incorrect'} · Correct option: {questions.find((q) => q.question_id === item.question_id)?.options[item.correct_option_index]}{item.explanation ? ` · ${item.explanation}` : ''}</p>)}<button className="secondary-button" type="button" onClick={() => { setQuestions([]); setResult(null); setAnswers({}) }}>Start another quiz</button></section>}
    </section>}
  </main>
}
