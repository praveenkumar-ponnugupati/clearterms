// Ready-to-send messages (POST /api/draft): written from the agreement, counted like a question, and a
// "send to" address is kept only when it is really in the agreement. Uses a stand-in AI server; nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { buildDraftMessages } = require('../contract-analysis');

const AGREEMENT = 'Gym membership. To cancel, send a letter to 12 Main Street, Springfield 30 days before renewal.';
let reply;
async function withFakeAI(run) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      seen.push(JSON.parse(body));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 100, completion_tokens: 100 }, choices: [{ message: { content: JSON.stringify(reply) }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, seen); } finally { server.close(); }
}
const service = (url, extra = {}) => createAIService({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', ...extra });
const ask = (ai, body, user = null) => ai.handle('chat', { headers: {}, body: { agreement: AGREEMENT, ...body }, clientId: 'ip', user });

test('a cancellation letter comes back ready to copy, with where to send it', () => withFakeAI(async (url, seen) => {
  reply = { subject: 'Cancelling my membership', body: 'Dear team, I am cancelling my membership. [Your name]', send_to: '12 Main Street, Springfield', notes: 'Send it 30 days before renewal.' };
  const r = await ask(service(url), { draft: 'cancel', language: 'es' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { subject: 'Cancelling my membership', body: 'Dear team, I am cancelling my membership. [Your name]', sendTo: '12 Main Street, Springfield', notes: 'Send it 30 days before renewal.' });
  assert.match(seen[0].messages[0].content, /notes: write in Spanish/);
  assert.match(seen[0].messages[0].content, /same language as the agreement/);
}));

test('an address that is not in the agreement is never shown', () => withFakeAI(async url => {
  reply = { subject: 'Cancel', body: 'Please cancel.', send_to: 'cancel@gym.example', notes: '' };
  assert.equal((await ask(service(url), { draft: 'cancel' })).body.sendTo, '');
}));

test('unknown kinds and a change request without a term are refused before the AI', () => withFakeAI(async (url, seen) => {
  assert.equal((await ask(service(url), { draft: 'lawsuit' })).status, 400);
  assert.equal((await ask(service(url), { draft: 'change_request' })).status, 400);
  assert.equal(seen.length, 0);
}));

test('a change request includes the term and what to ask', () => {
  const m = buildDraftMessages(AGREEMENT, 'en', 'change_request', { title: 'Early fee', change: 'Ask them to remove it.', quote: 'x' });
  assert.match(m[1].content, /THE TERM: Early fee\nWHAT TO ASK: Ask them to remove it\./);
});

test('with plans on, a message uses the question allowance', () => withFakeAI(async url => {
  reply = { subject: 'S', body: 'B', send_to: '', notes: '' };
  const ai = service(url, { PLANS_ENABLED: 'true' }), user = { id: 'u1' };
  assert.equal((await ask(ai, { draft: 'data_request' }, null)).status, 401);
  await ask(ai, { draft: 'data_request' }, user);
  assert.equal((await ai.planStatus(user)).usage.chat, 1);
}));
