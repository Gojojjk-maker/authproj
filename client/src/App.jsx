import React, { useState } from 'react'
import Register from './Register'
import Login from './Login'

export default function App() {
  const [view, setView] = useState('register') // 'register' or 'login'

  return (
    <div className="page">
      <header className="header">
        <h1>AuthProj</h1>
        <p className="tag">Demo Authentication</p>
      </header>

      <main className="card">
        <section className="left">
          {view === 'register' ? <Register /> : <Login onLoginSuccess={() => {}} />}
        </section>

        <aside className="right">
          <div style={{padding:6}}>
            {view === 'register' ? (
              <>
                <strong>Already a user?</strong>
                <p className="muted">Click below to go to the login fields.</p>
                <button className="btn secondary" onClick={() => setView('login')}>Login</button>
              </>
            ) : (
              <>
                <strong>New here?</strong>
                <p className="muted">Create an account to try the demo.</p>
                <button className="btn secondary" onClick={() => setView('register')}>Register</button>
              </>
            )}
          </div>
          <div style={{marginTop:18}}>
            <div className="status">Server status</div>
            <div className="muted small">Protected & refresh controls hidden in demo</div>
          </div>
        </aside>
      </main>
    </div>
  )
}
