import { useState, type FormEvent } from 'react'
import { api, json, type TestSheet } from './api'
import type { Action, PanelData } from './TeacherApp'

type DraftQuestion = { topicId: string; correctAnswer: string }

function TestEditor({ test, data, run, onDone }: { test: TestSheet | null; data: PanelData; run: Action; onDone: () => void }) {
  const topics = data.units.filter(u => !u.archived).flatMap(u => u.topics.filter(t => !t.archived).map(t => ({ ...t, label: `${u.grade}. sınıf · ${u.name} / ${t.name}` })))
  const [name, setName] = useState(test?.name ?? '')
  const [questions, setQuestions] = useState<DraftQuestion[]>(test ? test.questions.map(q => ({ topicId: q.topicId, correctAnswer: q.correctAnswer })) : [{ topicId: topics[0]?.id ?? '', correctAnswer: 'A' }])
  function count(value: number) {
    const n = Math.max(1, Math.min(200, value || 1))
    setQuestions(previous => Array.from({ length: n }, (_, i) => previous[i] ?? { topicId: topics[0]?.id ?? '', correctAnswer: 'A' }))
  }
  function change(index: number, patch: Partial<DraftQuestion>) { setQuestions(previous => previous.map((q, i) => i === index ? { ...q, ...patch } : q)) }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api(test ? `/teacher/tests/${test.id}` : '/teacher/tests', json(test ? 'PUT' : 'POST', { name, questions })), test ? 'Test güncellendi.' : 'Test oluşturuldu.')) onDone()
  }
  return <form className="teacher-panel teacher-test-editor" onSubmit={save}>
    <div className="teacher-section-head"><div><span className="teacher-eyebrow">{test ? 'TESTİ DÜZENLE' : 'YENİ TEST'}</span><h2>{test ? test.name : 'Cevap anahtarı oluştur'}</h2></div><button type="button" className="teacher-small muted" onClick={onDone}>Kapat</button></div>
    {topics.length === 0 && !test && <div className="teacher-error">Önce en az bir ünite ve konu ekleyin.</div>}
    <div className="teacher-form-grid"><label>Test adı<input value={name} onChange={e => setName(e.target.value)} placeholder="Örn. Karma tekrar 1" required /></label><label>Soru sayısı<input type="number" min={1} max={200} value={questions.length} onChange={e => count(Number(e.target.value))} disabled={!!test?.assignmentCount} /></label></div>
    <div className="teacher-question-list">{questions.map((q, i) => <div className="teacher-question-row" key={i}><strong>{i + 1}. soru</strong><label>Konu<select value={q.topicId} onChange={e => change(i, { topicId: e.target.value })} required><option value="">Konu seçin</option>{topics.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}{q.topicId && !topics.some(t => t.id === q.topicId) && <option value={q.topicId}>Arşivlenmiş konu</option>}</select></label><label>Doğru şık<select value={q.correctAnswer} onChange={e => change(i, { correctAnswer: e.target.value })}>{['A', 'B', 'C', 'D'].map(c => <option key={c}>{c}</option>)}</select></label></div>)}</div>
    <div className="teacher-form-actions"><button className="teacher-primary" disabled={!test && topics.length === 0}>{test ? 'Değişiklikleri kaydet' : 'Testi oluştur'}</button><span>Soru metinleri burada tutulmaz; yalnızca konu ve cevap anahtarı kaydedilir.</span></div>
  </form>
}

export function Tests({ data, run }: { data: PanelData; run: Action }) {
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const selected = data.tests.find(x => x.id === editing) ?? null
  return <><div className="teacher-page-title teacher-title-action"><div><span className="teacher-eyebrow">TESTLER</span><h1>Test ve cevap anahtarları</h1><p>Fiziksel testin her sorusunu bir konuyla eşleyin ve doğru şıkkı seçin.</p></div><button className="teacher-primary" onClick={() => setEditing('new')}>+ Yeni test</button></div>
    {editing && <TestEditor key={editing} test={selected} data={data} run={run} onDone={() => setEditing(null)} />}
    <div className="teacher-card-grid">{data.tests.map(test => <article className="teacher-panel teacher-test-card" key={test.id}><span className="teacher-eyebrow">CEVAP ANAHTARI</span><h2>{test.name}</h2><p>{test.questions.length} soru · {test.assignmentCount} atama</p><div className="teacher-answer-key">{test.questions.map(q => <span key={q.id}>{q.position}<strong>{q.correctAnswer}</strong></span>)}</div><button className="teacher-secondary" onClick={() => setEditing(test.id)}>Düzenle</button></article>)}</div>
    {data.tests.length === 0 && !editing && <div className="teacher-empty">Henüz test oluşturulmadı. Önce konu ekleyip ilk cevap anahtarını hazırlayın.</div>}
  </>
}
