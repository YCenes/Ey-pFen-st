import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api, json, type Student, type TestSheet, type Unit } from './api'
import { Catalog } from './catalog'
import { Tests } from './tests'
import { Students } from './students'

export type PanelData = { units: Unit[]; students: Student[]; tests: TestSheet[] }
export type Action = (work: () => Promise<unknown>, success?: string) => Promise<boolean>

function Login({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await api('/auth/login', json('POST', { username, password })); onLogin() }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return <main className="teacher-login"><div className="teacher-login-card">
    <span className="teacher-eyebrow">EYÜP YASİN BOL · ÖĞRETMEN ALANI</span>
    <h1>Tekrar hoş geldiniz.</h1><p>Öğrencilerinizin gelişimini buradan takip edebilirsiniz.</p>
    <form onSubmit={submit} className="teacher-form">
      <label>Kullanıcı adı<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></label>
      <label>Şifre<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      {error && <div className="teacher-error" role="alert">{error}</div>}
      <button className="teacher-primary" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Panele giriş yap'}</button>
    </form>
    <a className="teacher-back" href="/">← Ana sayfaya dön</a>
  </div></main>
}

function Layout({ children, tab, setTab, logout, message, data }: {
  children: ReactNode; tab: string; setTab: (tab: string) => void; logout: () => void; message: string; data: PanelData
}) {
  const navigation = [['overview', 'Genel bakış'], ['curriculum', 'Ünite ve konular'], ['tests', 'Testler'], ['students', 'Öğrenciler']]
  return <div className="teacher-app">
    <aside className="teacher-sidebar">
      <div className="teacher-brand"><span className="teacher-mark">e<span>.</span></span><span><strong>eyüpfenist</strong><small>ÖĞRETMEN PANELİ</small></span></div>
      <nav aria-label="Öğretmen menüsü">{navigation.map(([id, label]) => <button key={id} type="button" className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}</nav>
      <div className="teacher-side-bottom"><span>Öğrenci takibi, tek bir yerde.</span><button type="button" onClick={logout}>Çıkış yap</button></div>
    </aside>
    <div className="teacher-main-wrap"><header className="teacher-topbar"><span>Öğretmen alanı</span><div><span>{data.students.filter(s => !s.archived).length} aktif öğrenci</span><button type="button" onClick={logout}>Çıkış</button></div></header>
      <main className="teacher-main">{message && <div className="teacher-notice" role="status">{message}</div>}{children}</main>
    </div>
  </div>
}

function Overview({ data, setTab }: { data: PanelData; setTab: (tab: string) => void }) {
  const active = data.students.filter(x => !x.archived).length
  const topics = data.units.flatMap(x => x.topics).filter(x => !x.archived).length
  return <><div className="teacher-page-title"><span className="teacher-eyebrow">GENEL BAKIŞ</span><h1>Merhaba öğretmenim.</h1><p>Öğrenciler, testler ve konular elinizin altında.</p></div>
    <div className="teacher-stats"><div><span>Aktif öğrenci</span><strong>{active}</strong></div><div><span>Hazır test</span><strong>{data.tests.length}</strong></div><div><span>Aktif konu</span><strong>{topics}</strong></div></div>
    <section className="teacher-panel teacher-welcome"><div><h2>Bugün nereden başlayalım?</h2><p>Ünite ve konuları tanımlayın, cevap anahtarını hazırlayın, ardından testi öğrenciye atayın.</p></div><div className="teacher-quick-actions"><button className="teacher-primary" onClick={() => setTab('curriculum')}>Ünite ve konu ekle</button><button className="teacher-secondary" onClick={() => setTab('tests')}>Test oluştur</button><button className="teacher-secondary" onClick={() => setTab('students')}>Öğrencilere git</button></div></section>
    <section className="teacher-panel"><h2>Öğrenciler</h2>{active === 0 ? <p>Henüz aktif öğrenci bulunmuyor.</p> : <div className="teacher-list">{data.students.filter(s => !s.archived).slice(0, 6).map(s => <div key={s.id}><strong>{s.name}</strong><span>{s.grade}. sınıf</span></div>)}</div>}</section>
  </>
}

export default function TeacherApp() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const [tab, setTab] = useState('overview')
  const [data, setData] = useState<PanelData>({ units: [], students: [], tests: [] })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const refresh = useCallback(async () => {
    const [units, students, tests] = await Promise.all([
      api<Unit[]>('/teacher/units'), api<Student[]>('/teacher/students'), api<TestSheet[]>('/teacher/tests'),
    ])
    setData({ units, students, tests })
  }, [])
  useEffect(() => {
    api<{ authenticated: boolean }>('/auth/session').then(x => setAuthenticated(x.authenticated)).catch(() => setAuthenticated(false))
    const expired = () => setAuthenticated(false)
    window.addEventListener('teacher-session-expired', expired)
    return () => window.removeEventListener('teacher-session-expired', expired)
  }, [])
  useEffect(() => { if (authenticated) { setLoading(true); refresh().catch(e => setMessage((e as Error).message)).finally(() => setLoading(false)) } }, [authenticated, refresh])
  const run: Action = async (work, success = 'Değişiklik kaydedildi.') => {
    setMessage('')
    try { await work(); await refresh(); setMessage(success); return true }
    catch (e) { setMessage((e as Error).message); return false }
  }
  async function logout() { await api('/auth/logout', json('POST')).catch(() => {}); setAuthenticated(false); setTab('overview') }
  if (authenticated === null) return <div className="teacher-loading">Panel yükleniyor…</div>
  if (!authenticated) return <Login onLogin={() => setAuthenticated(true)} />
  return <Layout tab={tab} setTab={setTab} logout={logout} message={message} data={data}>
    {loading ? <div className="teacher-loading">Veriler yükleniyor…</div> : tab === 'overview' ? <Overview data={data} setTab={setTab} />
      : tab === 'curriculum' ? <Catalog units={data.units} run={run} />
      : tab === 'tests' ? <Tests data={data} run={run} />
      : <Students data={data} run={run} />}
  </Layout>
}
