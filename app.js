// ClearTerms request handling, shared by the local server (server.js) and the Vercel function (api/index.js).
// The site's own AI key (optional) comes from the environment; users can also send their own key per request
// (X-AI-Provider / X-AI-Key / X-AI-Model headers), which is used once and never stored or logged.
// Sign-in (optional) is handled by Firebase Authentication on Google Cloud; see auth.js and GOOGLE_CLOUD_SETUP.md.
const { createAIService } = require('./ai-service');
const { createAuth } = require('./auth');
const { fetchDocument } = require('./url-fetch');
const { createLocalLaw } = require('./local-law');
const { resolveLanguage } = require('./contract-analysis');

const MAX_BODY = 260_000;
const LINK_LIMIT = 30; // link fetches per visitor per 10 minutes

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
function createApp(env = process.env, { port, parallelMaxChars } = {}) {
  const onVercel = Boolean(env.VERCEL);
  const allowedOrigins = new Set([
    ...(port ? [`http://127.0.0.1:${port}`, `http://localhost:${port}`] : []),
    ...[env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_URL, env.VERCEL_BRANCH_URL].filter(Boolean).map(host => `https://${host}`),
    ...(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
  ]);
  const auth = createAuth(env);
  const localLaw = createLocalLaw();
  const ai = createAIService(env, { quotaStore: auth.quotaStore, localLaw, ...(parallelMaxChars != null ? { parallelMaxChars } : {}) });

  // Behind Vercel the visitor's address comes from Vercel's own header; locally, from the connection.
  // Other forwarding headers are ignored because visitors can set them.
  function clientId(req) {
    if (onVercel) return String(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim() || 'unknown';
    return req.socket.remoteAddress;
  }

  // Link fetches are counted in memory per visitor; on Vercel each instance keeps its own count.
  const linkUses = new Map();
  function allowLink(id) {
    const now = Date.now(), recent = (linkUses.get(id) || []).filter(t => now - t < 600_000);
    if (recent.length >= LINK_LIMIT) return false;
    recent.push(now);
    linkUses.set(id, recent);
    if (linkUses.size > 5000) linkUses.delete(linkUses.keys().next().value);
    return true;
  }

  const routes = { 'POST /api/regions/locate': 'locate', 'POST /api/local-law': 'local-law', 'POST /api/analyze': 'analyze', 'POST /api/chat': 'chat', 'POST /api/draft': 'draft', 'POST /api/fetch-url': 'fetch-url', 'GET /api/me': 'me', 'GET /api/plan': 'plan', 'DELETE /api/account': 'delete-account' };

  // Returns true when it answered the request, false when the path is not one of these routes.
  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') { send(res, 200, ai.health()); return true; }
    if (req.method === 'GET' && url.pathname === '/config') { send(res, 200, await auth.publicConfig()); return true; }
    // Places with local law notes, plus a suggested one from the visitor's network location (on Vercel only).
    if (req.method === 'GET' && url.pathname === '/api/regions') { send(res, 200, { regions: localLaw.list(), suggested: onVercel ? localLaw.suggest(req.headers) : null }); return true; }
    const kind = routes[`${req.method} ${url.pathname}`];
    if (!kind) return false;
    // Browsers always send Origin on POST and DELETE. A same-site GET may omit it; GET /api/me changes nothing.
    const origin = req.headers.origin;
    if (origin ? !allowedOrigins.has(origin) : req.method !== 'GET') { send(res, 403, { error: 'Open ClearTerms from its own address.' }); return true; }

    // A sign-in token is optional for the AI (guests are allowed) but required for account routes.
    let user;
    try { user = await auth.userFromRequest(req.headers); }
    catch (error) { send(res, error.status || 401, { error: error.message }); return true; }

    if (kind === 'plan') { send(res, 200, await ai.planStatus(user)); return true; }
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
    // The place with notes for the reader's device location. The page sends only names from its own
    // lookup (country, state code and name, city); never coordinates.
    if (kind === 'locate') {
      const pick = k => (typeof (body && body[k]) === 'string' ? body[k].slice(0, 100) : '');
      send(res, 200, localLaw.locate({ country: pick('country'), subdivision: pick('subdivision'), subdivisionName: pick('subdivisionName'), city: pick('city'), locality: pick('locality') }));
      return true;
    }
    // Local law notes without the AI, for the quick scan: the page sends the topics it found.
    if (kind === 'local-law') {
      const topics = Array.isArray(body && body.topics) ? body.topics.slice(0, 200) : [];
      const agreement = typeof (body && body.agreement) === 'string' ? body.agreement.slice(0, 200_000) : '';
      const result = localLaw.notesFor({ region: body && body.region, clauses: topics.map(category => ({ category })), agreement, language: resolveLanguage(body && body.language) });
      result ? send(res, 200, result) : send(res, 404, { error: 'No local law notes for that place yet.' });
      return true;
    }
    if (kind === 'fetch-url') {
      if (!allowLink(clientId(req))) { send(res, 429, { error: 'Too many links in a short time. Wait a few minutes and try again.' }); return true; }
      try {
        const doc = await fetchDocument(body && body.url);
        // Sent as a download that cannot run as a page here; the browser only reads it as data.
        res.writeHead(200, { 'Content-Type': doc.type, 'Content-Length': doc.body.length, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store',
          'Content-Disposition': 'attachment', 'Content-Security-Policy': 'sandbox', 'X-Document-Kind': doc.kind, 'X-Final-Url': encodeURI(doc.url) });
        res.end(doc.body);
      } catch (error) { send(res, error.status || 502, { error: error.status ? error.message : 'That link could not be opened.' }); }
      return true;
    }
    // A review asked for with { stream: true } is sent as it is written, one JSON object per line:
    // { type: 'summary' }, { type: 'point' } for each checked point, then { type: 'done', review } or { type: 'error' }.
    // Problems found before anything is sent (limits, keys) are answered with a normal error status.
    if ((kind === 'analyze' || kind === 'chat') && body && body.stream === true) {
      let started = false;
      const write = event => {
        if (!started) {
          res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' });
          started = true;
        }
        res.write(`${JSON.stringify(event)}\n`);
      };
      const result = await ai.handle(kind, { headers: req.headers, body, clientId: clientId(req), user, onEvent: write });
      if (!started && result.status !== 200) { send(res, result.status, result.body); return true; }
      write(result.status === 200 ? { type: 'done', review: result.body } : { type: 'error', status: result.status, ...result.body });
      res.end();
      return true;
    }
    // A ready-to-send message is counted and limited like a question (body.draft says which kind).
    if (kind === 'draft') {
      const result = await ai.handle('chat', { headers: req.headers, body: { ...body, draft: typeof (body && body.draft) === 'string' ? body.draft : 'unknown' }, clientId: clientId(req), user });
      send(res, result.status, result.body);
      return true;
    }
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
