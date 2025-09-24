/*
  Simple smoke test script for the API.
  - Runs signup (unique email), login, and GET /api/auth/me
  - Reuses cookies set by the server (httpOnly cookie)
  - Targets BASE (defaults to http://localhost:4000)

  Usage: node scripts/smoke-test.js
*/

const http = require('http');
const https = require('https');
const { URL } = require('url');

const BASE = process.env.API_BASE || 'http://localhost:4000';

function request(path, opts = {}) {
  const url = new URL(path, BASE);
  const lib = url.protocol === 'https:' ? https : http;

  const headers = opts.headers || {};
  const method = opts.method || 'GET';
  const body = opts.body ? JSON.stringify(opts.body) : null;
  if (body) headers['Content-Type'] = 'application/json';

  return new Promise((resolve, reject) => {
    const req = lib.request(url, { method, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        const setCookie = res.headers['set-cookie'];
        let json = null;
        try { json = text ? JSON.parse(text) : null } catch (e) { /* ignore */ }
        resolve({ status: res.statusCode, headers: res.headers, body: text, json, setCookie });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

(async function run() {
  console.log('Smoke test: target =', BASE);

  // 1) Signup with a unique email
  const unique = Date.now();
  const email = `smoke+${unique}@example.com`;
  const password = 'Password123!';
  const name = 'Smoke Test';

  console.log('\n1) Signup');
  try {
    const res = await request('/api/auth/signup', { method: 'POST', body: { name, email, password } });
    console.log('signup status:', res.status);
    console.log('signup body:', res.body);
  } catch (err) {
    console.error('signup error:', err.message || err);
    process.exit(2);
  }

  // 2) Login
  console.log('\n2) Login');
  let cookieJar = [];
  try {
    const loginRes = await request('/api/auth/login', { method: 'POST', body: { email, password } });
    console.log('login status:', loginRes.status);
    console.log('login body:', loginRes.body);
    if (loginRes.setCookie) {
      cookieJar = loginRes.setCookie.map((c) => c.split(';')[0]);
      console.log('received cookies:', cookieJar);
    } else {
      console.log('no set-cookie header received');
    }
  } catch (err) {
    console.error('login error:', err.message || err);
    process.exit(3);
  }

  // 3) Call /api/auth/me with cookie
  console.log('\n3) GET /api/auth/me');
  try {
    const headers = {};
    if (cookieJar.length) headers['Cookie'] = cookieJar.join('; ');
    const meRes = await request('/api/auth/me', { method: 'GET', headers });
    console.log('/api/auth/me status:', meRes.status);
    console.log('/api/auth/me body:', meRes.body);
  } catch (err) {
    console.error('/api/auth/me error:', err.message || err);
    process.exit(4);
  }

  console.log('\nSmoke test completed');
})();
