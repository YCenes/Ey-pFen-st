import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api, date, json, type Assignment, type Report, type Student } from './api'
import type { Action, PanelData } from './TeacherApp'

function Progress({ assignments }: { assignments: Assignment[] }) {
  const done = assignments.filter(a => a.completedAt).sort((a, b) => a.assignedAt.localeCompare(b.assignedAt))
  const topicRows = new Map<string, { name: string; correct: number; wrong: number; blank: number }>()
  for (const assignment of done) for (const answer of assignment.answers) {
    const key = answer.topicId
    const row = topicRows.get(key) ?? { name: `${answer.grade}. sınıf · ${answer.topicName}`, correct: 0, wrong: 0, blank: 0 }
    if (answer.status === 'correct') row.correct++
    if (answer.status === 'wrong') row.wrong++
    if (answer.status === 'blank') row.blank++
    topicRows.set(key, row)
  }
  return <section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">GELİŞİM</span><h2>Öğrenme yolculuğu</h2></div><span className="teacher-badge">{done.length} değerlendirilmiş test</span></div>
    {done.length ? <div className="teacher-progress-chart" role="img" aria-label="Testlere göre başarı yüzdesi">{done.map(a => { const total = a.correct + a.wrong + a.blank; const rate = total ? Math.round(a.correct / total * 100) : 0; return <div key={a.id} className="teacher-progress-column"><strong>%{rate}</strong><div className="teacher-progress-track"><span style={{ height: `${Math.max(rate, 2)}%` }} /></div><small title={a.testName}>{date(a.assignedAt)}</small></div> })}</div> : <p>Grafik için henüz değerlendirilmiş test yok.</p>}
    {topicRows.size > 0 && <div className="teacher-topic-results"><h3>Konu bazında doğru, yanlış ve boş</h3>{[...topicRows.values()].map(t => <div key={t.name} className="teacher-topic-result"><span>{t.name}</span><div><b className="good">{t.correct} D</b><b className="bad">{t.wrong} Y</b><b>{t.blank} B</b></div></div>)}</div>}
  </section>
}

function AnswerEditor({ assignment, onSaved, run }: { assignment: Assignment; onSaved: () => void; run: Action }) {
  const [answers, setAnswers] = useState<(string | null)[]>(assignment.answers.map(a => a.choice))
  async function save(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api(`/teacher/assignments/${assignment.id}/answers`, json('PUT', { answers })), 'Cevaplar kaydedildi ve analiz güncellendi.')) onSaved()
  }
  return <form className="teacher-panel teacher-answer-editor" onSubmit={save}><div className="teacher-section-head"><div><span className="teacher-eyebrow">CEVAP GİRİŞİ</span><h2>{assignment.testName}</h2></div><span className="teacher-badge">{assignment.answers.length} soru</span></div><p>Öğrencinin fotoğrafındaki işaretlemeleri seçin. İşaretlenmeyen soruları “Boş” bırakın.</p>
    <div className="teacher-answer-grid">{assignment.answers.map((answer, i) => <fieldset key={answer.questionId}><legend><strong>{answer.position}. soru</strong><small>{answer.grade}. sınıf · {answer.topicName}</small></legend><div>{['A', 'B', 'C', 'D', ''].map(c => <label key={c || 'blank'} className={answers[i] === (c || null) ? 'selected' : ''}><input type="radio" name={`question-${i}`} checked={answers[i] === (c || null)} onChange={() => setAnswers(previous => previous.map((value, index) => index === i ? c || null : value))} />{c || 'Boş'}</label>)}</div></fieldset>)}</div>
    <div className="teacher-form-actions"><button className="teacher-primary">{assignment.completedAt ? 'Cevapları güncelle' : 'Cevapları kaydet'}</button><span>Doğru cevaplar otomatik hesaplanır.</span></div>
  </form>
}

function ReportEditor({ student, run }: { student: Student; run: Action }) {
  const [month, setMonth] = useState(() => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit' }).formatToParts(new Date())
    return `${parts.find(part => part.type === 'year')?.value}-${parts.find(part => part.type === 'month')?.value}`
  })
  const [report, setReport] = useState<Report | null>(null)
  const [evaluation, setEvaluation] = useState('')
  const [goals, setGoals] = useState('')
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    const [year, m] = month.split('-')
    try { const result = await api<Report>(`/teacher/students/${student.id}/reports/${year}/${Number(m)}`); setReport(result); setEvaluation(result.evaluation); setGoals(result.goals); setError('') }
    catch (e) { setError((e as Error).message) }
  }, [student.id, month])
  useEffect(() => { void load() }, [load])
  async function save(e: FormEvent) {
    e.preventDefault()
    const [year, m] = month.split('-')
    await run(() => api(`/teacher/students/${student.id}/reports/${year}/${Number(m)}`, json('PUT', { evaluation, goals })), 'Rapor kaydedildi.')
    await load()
  }
  async function pdf() {
    const [year, m] = month.split('-')
    try {
      await api(`/teacher/students/${student.id}/reports/${year}/${Number(m)}`, json('PUT', { evaluation, goals }))
      await load()
      const response = await fetch(`/api/teacher/students/${student.id}/reports/${year}/${Number(m)}/pdf`, { credentials: 'same-origin' })
      if (!response.ok) throw new Error('PDF oluşturulamadı.')
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a'); link.href = url; link.download = `gelisim-raporu-${year}-${m}.pdf`; link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (e) { setError((e as Error).message) }
  }
  return <section className="teacher-panel teacher-report"><div className="teacher-section-head"><div><span className="teacher-eyebrow">VELİ RAPORU</span><h2>Aylık gelişim raporu</h2></div><label>Rapor ayı<input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label></div>
    {error && <div className="teacher-error" role="alert">{error}</div>}
    {report && <><div className="teacher-report-summary"><p>{report.summary}</p><div><span>{report.correct} doğru</span><span>{report.wrong} yanlış</span><span>{report.blank} boş</span></div></div>
      <div className="teacher-report-tests">{report.assignments.map(a => <div key={a.id}><strong>{a.testName}</strong><span>{a.completedAt ? `${a.correct} doğru · ${a.wrong} yanlış · ${a.blank} boş` : 'Sonuç bekleniyor'}</span></div>)}</div>
      <form className="teacher-form" onSubmit={save}><label>Öğretmen değerlendirmesi<textarea rows={4} maxLength={5000} value={evaluation} onChange={e => setEvaluation(e.target.value)} placeholder="Öğrencinin bu ayki çalışmasına dair değerlendirmeniz…" /></label><label>Sonraki hedefler<textarea rows={4} maxLength={5000} value={goals} onChange={e => setGoals(e.target.value)} placeholder="Önümüzdeki ay için hedefler…" /></label><div className="teacher-form-actions"><button className="teacher-primary">Raporu kaydet</button><button type="button" className="teacher-secondary" onClick={pdf}>PDF indir</button></div></form>
    </>}
  </section>
}

function StudentDetail({ student, data, run, onBack }: { student: Student; data: PanelData; run: Action; onBack: () => void }) {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [testId, setTestId] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [name, setName] = useState(student.name)
  const [grade, setGrade] = useState(student.grade)
  const [error, setError] = useState('')
  const load = useCallback(() => api<Assignment[]>(`/teacher/students/${student.id}/assignments`).then(setAssignments).catch(e => setError((e as Error).message)), [student.id])
  useEffect(() => { void load() }, [load])
  async function assign(e: FormEvent) { e.preventDefault(); if (await run(() => api('/teacher/assignments', json('POST', { studentId: student.id, testId })), 'Test atandı.')) { await load(); setTestId('') } }
  async function saveStudent(e: FormEvent) { e.preventDefault(); await run(() => api(`/teacher/students/${student.id}`, json('PUT', { name, grade })), 'Öğrenci güncellendi.') }
  async function changeArchive() { if (await run(() => api(`/teacher/students/${student.id}/${student.archived ? 'restore' : 'archive'}`, json('POST')))) onBack() }
  async function remove() { if (!window.confirm(`${student.name} ve tüm sonuçları kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`)) return; if (await run(() => api(`/teacher/students/${student.id}`, json('DELETE')), 'Öğrenci kalıcı olarak silindi.')) onBack() }
  const selected = assignments.find(a => a.id === editing)
  const byGrade = [5, 6, 7, 8].map(g => ({ grade: g, items: assignments.filter(a => a.studentGrade === g) })).filter(g => g.items.length)
  return <><button className="teacher-back-button" onClick={onBack}>← Öğrencilere dön</button><div className="teacher-page-title"><span className="teacher-eyebrow">ÖĞRENCİ DETAYI</span><h1>{student.name}</h1><p>{student.grade}. sınıf · {student.archived ? 'Arşivde' : 'Aktif öğrenci'}</p></div>
    {error && <div className="teacher-error">{error}</div>}
    <section className="teacher-panel"><div className="teacher-section-head"><h2>Öğrenci bilgileri</h2><span className="teacher-badge">{assignments.length} test ataması</span></div><form className="teacher-form-grid" onSubmit={saveStudent}><label>Ad<input value={name} onChange={e => setName(e.target.value)} required /></label><label>Sınıf<select value={grade} onChange={e => setGrade(Number(e.target.value))}>{[5, 6, 7, 8].map(g => <option key={g} value={g}>{g}. sınıf</option>)}</select></label><button className="teacher-secondary">Bilgileri kaydet</button></form><div className="teacher-danger-actions"><button onClick={changeArchive}>{student.archived ? 'Arşivden çıkar' : 'Öğrenciyi arşivle'}</button><button onClick={remove}>Kalıcı olarak sil</button></div></section>
    {!student.archived && <section className="teacher-panel"><h2>Test ata</h2><form onSubmit={assign} className="teacher-inline-form"><select aria-label="Atanacak test" value={testId} onChange={e => setTestId(e.target.value)} required><option value="">Test seçin</option>{data.tests.map(t => <option key={t.id} value={t.id}>{t.name} · {t.questions.length} soru</option>)}</select><button className="teacher-primary" disabled={!data.tests.length}>Testi ata</button></form><p className="teacher-hint">Aynı test bu öğrenciye tekrar atanabilir.</p></section>}
    <Progress assignments={assignments} />
    <section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">TEST GEÇMİŞİ</span><h2>Atanan testler</h2></div></div>{byGrade.length ? byGrade.map(group => <div key={group.grade} className="teacher-grade-history"><h3>{group.grade}. sınıf</h3><div className="teacher-list">{group.items.map(a => <div key={a.id}><div><strong>{a.testName}</strong><small>Atanma {date(a.assignedAt)} {a.completedAt && ` · Cevap girişi ${date(a.completedAt)}`}</small></div><span className="teacher-badge">{a.completedAt ? `${a.correct} D · ${a.wrong} Y · ${a.blank} B` : 'Bekliyor'}</span><button className="teacher-small" onClick={() => setEditing(a.id)}>{a.completedAt ? 'Cevapları düzelt' : 'Cevap gir'}</button></div>)}</div></div>) : <p>Henüz test atanmadı.</p>}</section>
    {selected && <AnswerEditor key={selected.id} assignment={selected} run={run} onSaved={() => { setEditing(null); void load() }} />}
    <ReportEditor student={student} run={run} />
  </>
}

export function Students({ data, run }: { data: PanelData; run: Action }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [grade, setGrade] = useState(5)
  const student = data.students.find(s => s.id === selected)
  async function add(e: FormEvent) { e.preventDefault(); if (await run(() => api('/teacher/students', json('POST', { name, grade })), 'Öğrenci eklendi.')) setName('') }
  if (student) return <StudentDetail key={student.id} student={student} data={data} run={run} onBack={() => setSelected(null)} />
  return <><div className="teacher-page-title"><span className="teacher-eyebrow">ÖĞRENCİLER</span><h1>Her öğrencinin yolu ayrı.</h1><p>Öğrencileri ekleyin, test atayın ve gelişimlerini takip edin.</p></div>
    <form className="teacher-panel teacher-add-student" onSubmit={add}><h2>Yeni öğrenci</h2><div className="teacher-form-grid"><label>Adı<input value={name} onChange={e => setName(e.target.value)} placeholder="Öğrencinin adı" required /></label><label>Sınıf<select value={grade} onChange={e => setGrade(Number(e.target.value))}>{[5, 6, 7, 8].map(g => <option key={g} value={g}>{g}. sınıf</option>)}</select></label><button className="teacher-primary">Öğrenci ekle</button></div></form>
    <section className="teacher-panel"><div className="teacher-section-head"><h2>Aktif öğrenciler</h2><span className="teacher-badge">{data.students.filter(s => !s.archived).length} öğrenci</span></div><div className="teacher-list">{data.students.filter(s => !s.archived).map(s => <button key={s.id} className="teacher-student-link" onClick={() => setSelected(s.id)}><strong>{s.name}</strong><span>{s.grade}. sınıf</span><span>Detaylar →</span></button>)}</div>{!data.students.some(s => !s.archived) && <p>Henüz aktif öğrenci bulunmuyor.</p>}</section>
    {data.students.some(s => s.archived) && <section className="teacher-panel"><h2>Arşiv</h2><div className="teacher-list">{data.students.filter(s => s.archived).map(s => <button key={s.id} className="teacher-student-link" onClick={() => setSelected(s.id)}><strong>{s.name}</strong><span>{s.grade}. sınıf</span><span>Görüntüle →</span></button>)}</div></section>}
  </>
}
