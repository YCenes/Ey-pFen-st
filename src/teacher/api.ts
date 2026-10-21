export type Topic = { id: string; name: string; sortOrder: number; archived: boolean }
export type Unit = { id: string; grade: number; name: string; sortOrder: number; archived: boolean; topics: Topic[] }
export type Student = { id: string; name: string; grade: number; archived: boolean }
export type Question = { id: string; position: number; topicId: string; topicName: string; unitName: string; grade: number; correctAnswer: string }
export type TestSheet = { id: string; name: string; questions: Question[]; assignmentCount: number }
export type Answer = { questionId: string; position: number; topicId: string; choice: string | null; correctAnswer: string; status: 'pending' | 'correct' | 'wrong' | 'blank'; topicName: string; unitName: string; grade: number }
export type Assignment = { id: string; studentId: string; testId: string; testName: string; assignedAt: string; completedAt: string | null; studentGrade: number; correct: number; wrong: number; blank: number; answers: Answer[] }
export type TopicResult = { topic: string; unit: string; grade: number; correct: number; wrong: number; blank: number; total: number }
export type Report = { studentId: string; studentName: string; grade: number; year: number; month: number; evaluation: string; goals: string; correct: number; wrong: number; blank: number; assignments: Assignment[]; topics: TopicResult[]; summary: string; generatedAt: string }

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: { 'X-Requested-With': 'XMLHttpRequest', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: string }
    if (response.status === 401 && path !== '/auth/login') window.dispatchEvent(new Event('teacher-session-expired'))
    throw new Error(data.error ?? (response.status === 401 ? 'Kullanıcı adı veya şifre hatalı.' : `İşlem başarısız (${response.status}).`))
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
export const date = (value: string) => new Date(value).toLocaleDateString('tr-TR')
