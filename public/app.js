let accessToken = null;

const out = (v) => {
  const el = document.getElementById('out');
  if (!el) return;
  // If v is a string, display it. If it's an object with `msg`, show `msg` only.
  if (typeof v === 'string') {
    el.textContent = v;
    return;
  }
  if (v && typeof v === 'object' && v.msg) {
    el.textContent = v.msg;
    return;
  }
  // Fallback: display simple success/failure
  if (v && v.message) el.textContent = v.message;
  else el.textContent = JSON.stringify(v, null, 2);
};

// Attach register handler only if the form exists on the page
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('regEmail');
    const passwordEl = document.getElementById('regPassword');
    const email = emailEl ? emailEl.value : '';
    const password = passwordEl ? passwordEl.value : '';
    const res = await fetch('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const json = await res.json();
    const resultEl = document.getElementById('regResult');
    const message = (json && (json.message || json.msg)) || (res.ok ? 'Registered' : 'Registration failed');
    if (resultEl) resultEl.textContent = message;
  });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const res = await fetch('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const json = await res.json();
    if (res.ok) {
      // Only keep access token in memory; never expose refresh token in UI
      accessToken = json.accessToken || json.token || null;
      out('Logged in');
    } else {
      out((json && (json.message || json.msg)) || 'Login failed');
    }
  });
}

const protectedBtn = document.getElementById('protectedBtn');
if (protectedBtn) {
  protectedBtn.addEventListener('click', async () => {
    const res = await fetch('/api/protected', {
      headers: { 'Authorization': 'Bearer ' + (accessToken || '') }
    });
    out(await res.json());
  });
}

const refreshBtn = document.getElementById('refreshBtn');
if (refreshBtn) {
  refreshBtn.addEventListener('click', async () => {
    const res = await fetch('/api/refresh-token', { method: 'POST', credentials: 'include' });
    const json = await res.json();
    if (res.ok) {
      accessToken = json.accessToken;
      out('Access token refreshed');
    } else out((json && (json.message || json.msg)) || 'Refresh failed');
  });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    const res = await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    const json = await res.json();
    out((json && (json.message || json.msg)) || 'Logged out');
    accessToken = null;
  });
}
