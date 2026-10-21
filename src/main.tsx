import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import TeacherApp from './teacher/TeacherApp'
import './styles.css'
import './teacher/teacher.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {window.location.pathname.startsWith('/ogretmen') ? <TeacherApp /> : <App />}
  </React.StrictMode>,
)
