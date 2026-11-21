// Local ClearTerms server: serves the page and the API (see app.js). When hosted on Vercel,
// the page is served as static files and the API runs in api/index.js instead.
// Start: npm start   (same as: node --env-file-if-exists=.env server.js)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createApp } = require('./app');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 3210);
const PUBLIC_FILES = { '/': 'index.html', '/llm-adapter.js': 'llm-adapter.js', '/contract-analysis.js': 'contract-analysis.js', '/cost-meter.js': 'cost-meter.js' };
const app = createApp(process.env, { port: PORT });

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${HOST}:${PORT}`);
  if (req.method === 'GET' && PUBLIC_FILES[pathname]) {
    const file = PUBLIC_FILES[pathname];
    const type = file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    try { return app.send(res, 200, fs.readFileSync(path.join(__dirname, file), 'utf8'), type); }
    catch { return app.send(res, 500, { error: 'The app page could not be loaded.' }); }
  }
  // Interface text for each language (i18n/<code>.json), loaded by the page when a language is chosen.
  const i18n = req.method === 'GET' && /^\/i18n\/([A-Za-z-]{2,8})\.json$/.exec(pathname);
  if (i18n) {
    try { return app.send(res, 200, JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n', `${i18n[1]}.json`), 'utf8'))); }
    catch { return app.send(res, 404, { error: 'No text for that language.' }); }
  }
  if (!(await app.handle(req, res))) app.send(res, 404, { error: 'Page not found.' });
});

server.listen(PORT, HOST, async () => {
  console.log(`ClearTerms is running at http://localhost:${PORT}`);
  console.log(await app.describe());
});
