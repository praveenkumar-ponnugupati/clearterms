// ClearTerms request handling, shared by the local server (server.js) and the Vercel function (api/index.js).
// The site's own AI key (optional) comes from the environment; users can also send their own key per request
// (X-AI-Provider / X-AI-Key / X-AI-Model headers), which is used once and never stored or logged.
// Sign-in (optional) is handled by Firebase Authentication on Google Cloud; see auth.js and GOOGLE_CLOUD_SETUP.md.
const { createAIService } = require('./ai-service');
const { createAuth } = require('./auth');

const MAX_BODY = 260_000;

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

async function readJson(req) {
  // Vercel may have read the body already.
  if (req.body !== undefined && req.body !== null && typeof req.body !== 'string' && !Buffer.isBuffer(req.body)) return req.body;
  let data = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? String(req.body) : '';
  if (!data) {
    for await (const chunk of req) {
      data += chunk;
      if (Buffer.byteLength(data) > MAX_BODY) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    }
  }
  if (Buffer.byteLength(data) > MAX_BODY) throw Object.assign(new Error('Request is too large.'), { status: 413 });
  try { return JSON.parse(data); }
  catch { throw Object.assign(new Error('The request could not be read.'), { status: 400 }); }
}

// options.port: the local port, so the page's own address is allowed to call the API.
function createApp(env = process.env, { port } = {}) {
  const onVercel = Boolean(env.VERCEL);
  const allowedOrigins = new Set([
    ...(port ? [`http://127.0.0.1:${port}`, `http://localhost:${port}`] : []),
    ...[env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_URL, env.VERCEL_BRANCH_URL].filter(Boolean).map(host => `https://${host}`),
    ...(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
  ]);
  const auth = createAuth(env);
  const ai = createAIService(env, { quotaStore: auth.quotaStore });

  // Behind Vercel the visitor's address comes from Vercel's own header; locally, from the connection.
  // Other forwarding headers are ignored because visitors can set them.
  function clientId(req) {
    if (onVercel) return String(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim() || 'unknown';
    return req.socket.remoteAddress;
  }

  const routes = { 'POST /api/analyze': 'analyze', 'POST /api/chat': 'chat', 'GET /api/me': 'me', 'DELETE /api/account': 'delete-account' };

  // Returns true when it answered the request, false when the path is not one of these routes.
  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') { send(res, 200, ai.health()); return true; }
    if (req.method === 'GET' && url.pathname === '/config') { send(res, 200, await auth.publicConfig()); return true; }
    const kind = routes[`${req.method} ${url.pathname}`];
    if (!kind) return false;
    // Browsers always send Origin on POST and DELETE. A same-site GET may omit it; GET /api/me changes nothing.
    const origin = req.headers.origin;
    if (origin ? !allowedOrigins.has(origin) : req.method !== 'GET') { send(res, 403, { error: 'Open ClearTerms from its own address.' }); return true; }

    // A sign-in token is optional for the AI (guests are allowed) but required for account routes.
    let user;
    try { user = await auth.userFromRequest(req.headers); }
    catch (error) { send(res, error.status || 401, { error: error.message }); return true; }

    if (kind === 'me') { user ? send(res, 200, { user }) : send(res, 401, { error: 'Not signed in.' }); return true; }
    if (kind === 'delete-account') {
      if (!user) { send(res, 401, { error: 'Sign in to delete your account.' }); return true; }
      try { await auth.deleteUser(user.id); send(res, 200, { deleted: true }); }
      catch (error) { send(res, error.status || 502, { error: error.message }); }
      return true;
    }

    let body;
    try { body = await readJson(req); }
    catch (error) { send(res, error.status || 400, { error: error.message }); return true; }
    const result = await ai.handle(kind, { headers: req.headers, body, clientId: clientId(req), user });
    send(res, result.status, result.body);
    return true;
  }

  async function describe() {
    const lines = [ai.describe()];
    if (!auth.enabled) lines.push('Sign-in: off (add FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY to .env to turn it on).');
    else lines.push(await auth.checkServerAccess()
      ? 'Sign-in: on (Firebase). Daily limits are kept in Firestore.'
      : 'Sign-in: on (Firebase). No Google Cloud credentials, so limits are counted in memory and account deletion is off. Run: gcloud auth application-default login');
    return lines.join('\n');
  }

  return { handle, send, describe };
}

module.exports = { createApp };
