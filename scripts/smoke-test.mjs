// ESM smoke test script using global fetch (Node 18+)
// Usage: node scripts/smoke-test.mjs

const BASE = process.env.API_BASE || 'http://localhost:4000';

async function doRequest(path, { method = 'GET', headers = {}, body = null } = {}) {
  const url = new URL(path, BASE).toString();
  const opts = { method, headers };
  if (body) {
    opts.body = JSON.stringify(body);
    opts.headers = { ...opts.headers, 'Content-Type': 'application/json' };
  }

  const res = await fetch(url, opts);
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null } catch (e) { /* ignore */ }
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, headers: res.headers, body: text, json, setCookie };
}

(async function run() {
  console.log('Smoke test: target =', BASE);

  const unique = Date.now();
  const email = `smoke+${unique}@example.com`;
  const password = 'Password123!';
  const name = 'Smoke Test';

  console.log('\n1) Signup');
  try {
    const r = await doRequest('/api/auth/signup', { method: 'POST', body: { name, email, password } });
    console.log('signup status:', r.status);
    console.log('signup body:', r.body);
  } catch (err) {
    console.error('signup error:', err);
    process.exit(2);
  }

  console.log('\n2) Login');
  let cookieHeader = '';
  try {
    const login = await doRequest('/api/auth/login', { method: 'POST', body: { email, password } });
    console.log('login status:', login.status);
    console.log('login body:', login.body);
    // Node fetch doesn't expose all cookie headers straightforwardly; try to read set-cookie
    const sc = login.setCookie;
    if (sc) {
      // Try to extract the auth-token value robustly (avoid issues with commas/newlines in Expires)
      const m = sc.match(/auth-token=([^;\s]+)/);
      const tokenVal = m ? m[1] : null;
      if (tokenVal) {
        cookieHeader = `auth-token=${tokenVal}`;
      } else {
        // Fallback: take the first name=value segment before a semicolon
        cookieHeader = sc.split(';')[0].trim();
      }
      console.log('received set-cookie header:', sc);
      console.log('parsed cookie header:', cookieHeader);
    } else {
      console.log('no set-cookie header visible from fetch response');
    }
  } catch (err) {
    console.error('login error:', err);
    process.exit(3);
  }

  console.log('\n3) GET /api/auth/me');
  try {
    const headers = {};
    if (cookieHeader) headers['Cookie'] = cookieHeader;
    const me = await doRequest('/api/auth/me', { method: 'GET', headers });
    console.log('/api/auth/me status:', me.status);
    console.log('/api/auth/me body:', me.body);
  } catch (err) {
    console.error('/api/auth/me error:', err);
    process.exit(4);
  }

  console.log('\nSmoke test completed');
})();
