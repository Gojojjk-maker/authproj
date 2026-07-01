const { spawn } = require('child_process');
const http = require('http');

const PORT = process.env.PORT || 5000;
const SERVER_CMD = 'node';
const SERVER_ARGS = ['src/server.js'];

function httpRequest(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: '127.0.0.1',
      port: PORT,
      path,
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers)
    };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data || '{}'); } catch (e) { parsed = data; }
        resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed });
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function run() {
  console.log('Starting server...');
  const serverProc = spawn(SERVER_CMD, SERVER_ARGS, { stdio: ['ignore', 'pipe', 'pipe'], env: process.env });

  let started = false;
  const startTimeout = setTimeout(() => {
    if (!started) {
      console.error('Server did not start in time.');
      serverProc.kill();
      process.exit(1);
    }
  }, 15000);

  serverProc.stdout.on('data', (d) => {
    const s = d.toString();
    process.stdout.write(s);
    if (!started && /Server running on port|Server listening|Connected to DB/i.test(s)) {
      started = true;
      clearTimeout(startTimeout);
      runTests().then(() => {
        serverProc.kill();
      }).catch((err) => {
        console.error('Tests failed:', err);
        serverProc.kill();
        process.exit(1);
      });
    }
  });

  serverProc.stderr.on('data', (d) => process.stderr.write(d.toString()));

  serverProc.on('exit', (code) => {
    console.log('Server process exited with', code);
    process.exit(0);
  });
}

async function runTests() {
  console.log('Running auth tests...');
  const email = `testuser_${Date.now()}@example.com`;
  const password = 'Password123!';
  const username = 'testuser';

  // 1) Register
  const reg = await httpRequest('POST', '/api/register', { email, username, password });
  console.log('Register:', reg.statusCode, reg.body);

  // 2) Duplicate register should return 409
  const reg2 = await httpRequest('POST', '/api/register', { email, username, password });
  console.log('Duplicate register:', reg2.statusCode, reg2.body);

  // 3) Login
  const login = await httpRequest('POST', '/api/login', { email, password });
  console.log('Login:', login.statusCode, login.body);

  if (login.statusCode !== 200) {
    throw new Error('Login failed, cannot continue tests');
  }

  const accessToken = login.body && login.body.accessToken;
  if (!accessToken) throw new Error('No accessToken returned from login');

  // 4) Access protected route
  const prot = await httpRequest('GET', '/api/protected', null, { Authorization: `Bearer ${accessToken}` });
  console.log('Protected:', prot.statusCode, prot.body);

  // 5) Wrong password login
  const badLogin = await httpRequest('POST', '/api/login', { email, password: 'badpass' });
  console.log('Bad login:', badLogin.statusCode, badLogin.body);

  console.log('Auth tests completed.');
}

run();
