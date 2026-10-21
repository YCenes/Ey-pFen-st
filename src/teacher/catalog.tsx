import { useState, type FormEvent } from 'react'
import { api, json, type Topic, type Unit } from './api'
import type { Action } from './TeacherApp'

function TopicRow({ topic, unit, run }: { topic: Topic; unit: Unit; run: Action }) {
  const [name, setName] = useState(topic.name)
  const [sortOrder, setSortOrder] = useState(topic.sortOrder)
  return <div className={`teacher-catalog-row ${topic.archived ? 'is-archived' : ''}`}>
    <input aria-label="Konu adı" value={name} onChange={e => setName(e.target.value)} />
    <input aria-label="Konu sırası" className="teacher-number" type="number" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))} />
    <button className="teacher-small" onClick={() => run(() => api(`/teacher/topics/${topic.id}`, json('PUT', { name, sortOrder })))}>Kaydet</button>
    <button className="teacher-small muted" onClick={() => run(() => api(`/teacher/topics/${topic.id}/${topic.archived ? 'restore' : 'archive'}`, json('POST')))}>{topic.archived ? 'Geri al' : 'Arşivle'}</button>
    {unit.archived && <span className="teacher-hint">Ünite arşivde</span>}
  </div>
}

function UnitCard({ unit, run }: { unit: Unit; run: Action }) {
  const [name, setName] = useState(unit.name)
  const [sortOrder, setSortOrder] = useState(unit.sortOrder)
  const [topicName, setTopicName] = useState('')
  async function addTopic(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api(`/teacher/units/${unit.id}/topics`, json('POST', { name: topicName, sortOrder: unit.topics.length + 1 })), 'Konu eklendi.')) setTopicName('')
  }
  return <article className={`teacher-panel teacher-unit ${unit.archived ? 'is-archived' : ''}`}>
    <div className="teacher-unit-head"><div><span className="teacher-eyebrow">{unit.grade}. SINIF · ÜNİTE</span><h3>{unit.name}</h3></div><span className="teacher-badge">{unit.archived ? 'Arşivde' : `${unit.topics.filter(t => !t.archived).length} konu`}</span></div>
    <div className="teacher-catalog-row"><input aria-label="Ünite adı" value={name} onChange={e => setName(e.target.value)} /><input aria-label="Ünite sırası" className="teacher-number" type="number" value={sortOrder} onChange={e => setSortOrder(Number(e.target.value))} /><button className="teacher-small" onClick={() => run(() => api(`/teacher/units/${unit.id}`, json('PUT', { grade: unit.grade, name, sortOrder })))}>Kaydet</button><button className="teacher-small muted" onClick={() => run(() => api(`/teacher/units/${unit.id}/${unit.archived ? 'restore' : 'archive'}`, json('POST')))}>{unit.archived ? 'Geri al' : 'Arşivle'}</button></div>
    <div className="teacher-topic-list">{unit.topics.map(t => <TopicRow key={t.id} topic={t} unit={unit} run={run} />)}</div>
    {!unit.archived && <form onSubmit={addTopic} className="teacher-inline-form"><input placeholder="Yeni konu adı" value={topicName} onChange={e => setTopicName(e.target.value)} required /><button className="teacher-secondary">+ Konu ekle</button></form>}
  </article>
}

export function Catalog({ units, run }: { units: Unit[]; run: Action }) {
  const [grade, setGrade] = useState(5)
  const [name, setName] = useState('')
  async function add(e: FormEvent) {
    e.preventDefault()
    if (await run(() => api('/teacher/units', json('POST', { grade, name, sortOrder: units.filter(u => u.grade === grade).length + 1 })), 'Ünite eklendi.')) setName('')
  }
  return <><div className="teacher-page-title"><span className="teacher-eyebrow">MÜFREDAT</span><h1>Ünite ve konular</h1><p>Her sınıfın konularını burada düzenleyin. Kullanılmış kayıtlar arşivlendiğinde eski sonuçlar korunur.</p></div>
    <div className="teacher-grade-tabs" role="group" aria-label="Sınıf seçimi">{[5, 6, 7, 8].map(n => <button key={n} className={grade === n ? 'active' : ''} onClick={() => setGrade(n)}>{n}. sınıf</button>)}</div>
    <form className="teacher-panel teacher-inline-form teacher-add-unit" onSubmit={add}><label>Yeni ünite<input value={name} onChange={e => setName(e.target.value)} placeholder="Örn. Güneş, Dünya ve Ay" required /></label><button className="teacher-primary">+ Ünite ekle</button></form>
    {units.filter(u => u.grade === grade).length ? units.filter(u => u.grade === grade).map(u => <UnitCard key={u.id} unit={u} run={run} />) : <div className="teacher-empty">Bu sınıf için henüz ünite eklenmedi.</div>}
  </>
}
