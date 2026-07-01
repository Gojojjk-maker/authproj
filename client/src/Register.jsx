import React, { useState } from 'react'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const register = async (e) => {
    e.preventDefault()
    setMessage('Creating account...')
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const json = await res.json()
      if (res.ok) setMessage('Registered successfully')
      else setMessage(json.message || 'Registration failed')
    } catch (err) {
      setMessage('Network error')
    }
  }

  return (
    <div className="card">
      <h2 style={{marginTop:0}}>Create an account</h2>
      <form onSubmit={register} className="form">
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@domain.com" />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" />
        <div style={{marginTop:12}}>
          <button className="btn">Register</button>
        </div>
        <div className="muted">{message}</div>
      </form>
    </div>
  )
}
