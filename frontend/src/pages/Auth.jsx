import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (localStorage.getItem('token')) navigate('/')

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit() {
    setError('')
    const url = tab === 'login' ? '/auth/login' : '/auth/register'
    const body = tab === 'login'
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password }

    try {
      const res = await fetch(`${API}${url}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate('/')
    } catch {
      setError('Connection failed. Is the server running?')
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px',
    border: '1px solid #e2e8f0', borderRadius: '10px',
    fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">📚 StudyBuddy</div>
        <div className="auth-sub">find your perfect study spot in Istanbul</div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => setTab('login')}
          >Login</button>
          <button
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => setTab('register')}
          >Register</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {tab === 'register' && (
            <input
              name="name" placeholder="your name"
              value={form.name} onChange={update}
              onKeyDown={e => e.key === 'Enter' && submit()}
              style={inputStyle}
            />
          )}
          <input
            name="email" type="email" placeholder="email"
            value={form.email} onChange={update}
            onKeyDown={e => e.key === 'Enter' && submit()}
            style={inputStyle}
          />
          <input
            name="password" type="password" placeholder="password"
            value={form.password} onChange={update}
            onKeyDown={e => e.key === 'Enter' && submit()}
            style={inputStyle}
          />
          <button className="btn btn-primary" onClick={submit}
            style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
            {tab === 'login' ? 'Login' : 'Create Account'}
          </button>
          {error && <div className="form-error">{error}</div>}
        </div>
      </div>
    </div>
  )
}