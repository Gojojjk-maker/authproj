import React, { useState } from 'react'

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const login = async (e) => {
    e.preventDefault()
    setMessage('Signing in...')
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const json = await res.json()
      if (res.ok) {
        setMessage('Logged in')
        onLoginSuccess && onLoginSuccess()
      } else setMessage(json.message || 'Login failed')
    } catch (err) {
      setMessage('Network error')
    }
  }

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={login} className="form">
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" />
        <div className="actions">
          <button className="btn">Login</button>
        </div>
        <div className="muted">{message}</div>
      </form>
    </div>
  )
}
