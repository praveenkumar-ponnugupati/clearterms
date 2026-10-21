// Local ClearTerms server: serves the page and the AI endpoints.
// The site's own AI key (optional) lives in .env; users can also send their own key per request
// (X-AI-Provider / X-AI-Key / X-AI-Model headers), which is used once and never stored or logged.
// Sign-in (optional) is handled by Supabase Auth; see auth.js and SUPABASE_SETUP.md.
// Start: npm start   (same as: node --env-file-if-exists=.env server.js)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createAIService } = require('./ai-service');
const { createAuth } = require('./auth');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 3210);
const ROOT = __dirname;
const PUBLIC_FILES = { '/': 'index.html', '/llm-adapter.js': 'llm-adapter.js', '/contract-analysis.js': 'contract-analysis.js' };
const MAX_BODY = 260_000;
const ALLOWED_ORIGINS = new Set([`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`, ...(process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)]);
const auth = createAuth(process.env);
const ai = createAIService(process.env, { quotaStore: auth.quotaStore });

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

async function readJson(req) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (Buffer.byteLength(data) > MAX_BODY) throw Object.assign(new Error('Request is too large.'), { status: 413 });
  }
  try { return JSON.parse(data); }
  catch { throw Object.assign(new Error('The request could not be read.'), { status: 400 }); }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, ai.health());
  if (req.method === 'GET' && url.pathname === '/config') return send(res, 200, auth.publicConfig());
  if (req.method === 'GET' && PUBLIC_FILES[url.pathname]) {
    const file = PUBLIC_FILES[url.pathname];
    const type = file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    try { return send(res, 200, fs.readFileSync(path.join(ROOT, file), 'utf8'), type); }
    catch { return send(res, 500, { error: 'The app page could not be loaded.' }); }
  }
  const routes = { 'POST /api/analyze': 'analyze', 'POST /api/chat': 'chat', 'GET /api/me': 'me', 'DELETE /api/account': 'delete-account' };
  const kind = routes[`${req.method} ${url.pathname}`];
  if (!kind) return send(res, 404, { error: 'Page not found.' });
  if (!ALLOWED_ORIGINS.has(req.headers.origin)) return send(res, 403, { error: 'Open ClearTerms from its own address.' });

  // A sign-in token is optional for the AI (guests are allowed) but required for account routes.
  let user;
  try { user = await auth.userFromRequest(req.headers); }
  catch (error) { return send(res, error.status || 401, { error: error.message }); }

  if (kind === 'me') return user ? send(res, 200, { user }) : send(res, 401, { error: 'Not signed in.' });
  if (kind === 'delete-account') {
    if (!user) return send(res, 401, { error: 'Sign in to delete your account.' });
    try { await auth.deleteUser(user.id); return send(res, 200, { deleted: true }); }
    catch (error) { return send(res, error.status || 502, { error: error.message }); }
  }

  let body;
  try { body = await readJson(req); }
  catch (error) { return send(res, error.status || 400, { error: error.message }); }
  const result = await ai.handle(kind, { headers: req.headers, body, clientId: req.socket.remoteAddress, user });
  return send(res, result.status, result.body);
});

server.listen(PORT, HOST, () => {
  console.log(`ClearTerms is running at http://localhost:${PORT}`);
  console.log(ai.describe());
  console.log(auth.enabled ? `Sign-in: on (Supabase${auth.quotaStore ? ', per-account limits in the database' : ', add SUPABASE_SECRET_KEY for per-account limits and account deletion'}).` : 'Sign-in: off (add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to .env to turn it on).');
});
