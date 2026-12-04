// Locked review cache (review-cache.js): a repeat of the same review comes back without the AI, the
// allowance or the budget, and what is stored can't be read or even found without the agreement text.
// Uses a stand-in AI server on this computer, so nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { createReviewCache } = require('../review-cache');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year.';
const ANSWER = JSON.stringify({
  agreement_type: 'Gym', summary: 'A monthly gym membership that renews by itself.', not_addressed: [], costs: { term_months: null, term_quote: null, items: [] },
  clauses: [{ category: 'renewal', risk: 'high', typical: true, title: 'Renews every year', plain_english: 'It renews unless you cancel.', why_it_matters: 'You keep paying.', how_to_avoid: 'Cancel in time.', quote: 'This membership renews automatically each year.', section: null, page: null, question_to_ask: 'How do I cancel?' }]
});

async function withFakeAI(run) {
  let calls = 0;
  const server = http.createServer((req, res) => {
    req.resume();
    req.on('end', () => {
      calls++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 100, completion_tokens: 100 }, choices: [{ message: { content: ANSWER }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, () => calls); } finally { server.close(); }
}

// A stand-in for Firestore that keeps what would be stored, so the test can look at it.
function fakeStore() {
  const docs = new Map();
  return { docs, cacheGet: async id => docs.get(id) || null, cacheSet: async (id, doc) => { docs.set(id, JSON.parse(JSON.stringify(doc))); } };
}
const service = (url, extra = {}, store = fakeStore()) => createAIService({
  AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', QUOTA_SALT: 'test-secret', ...extra
}, { parallelMaxChars: 0, quotaStore: { ...store, take: async () => true, takeTotal: async () => true } });
const review = (ai, body = {}, user = null, onEvent = null) => ai.handle('analyze', { headers: {}, body: { agreement: AGREEMENT, ...body }, clientId: 'ip', user, onEvent });

test('the same review again comes from the cache, without the AI', () => withFakeAI(async (url, calls) => {
  const ai = service(url);
  const first = await review(ai);
  assert.equal(first.status, 200);
  assert.ok(!first.body.meta.cached);
  const again = await review(ai);
  assert.equal(again.status, 200);
  assert.equal(again.body.meta.cached, true);
  assert.deepEqual(again.body.clauses, first.body.clauses);
  assert.equal(calls(), 1);
  // Another language or other text is a new review.
  await review(ai, { language: 'es' });
  await review(ai, { agreement: AGREEMENT + ' Fees may change.' });
  assert.equal(calls(), 3);
}));

test('a cached review is sent as it would be written: summary first, then each point', () => withFakeAI(async url => {
  const ai = service(url);
  await review(ai);
  const events = [];
  await review(ai, {}, null, e => events.push(e.type));
  assert.deepEqual(events, ['summary', 'point']);
}));

test('nothing readable is stored: no agreement words, no review words', () => withFakeAI(async url => {
  const store = fakeStore();
  await review(service(url, {}, store));
  assert.equal(store.docs.size, 1);
  const [id, doc] = [...store.docs][0];
  const stored = JSON.stringify(doc);
  for (const words of ['Gym', 'membership', '39.99', 'renews', 'Renews every year', 'Cancel in time']) assert.ok(!stored.includes(words), words);
  assert.match(id, /^[0-9a-f]{64}$/);
  assert.ok(doc.expiresAt, 'reviews expire');
}));

test('a stored review can only be opened with the same text and the server secret', async () => {
  const store = fakeStore();
  const a = createReviewCache({ store, secret: 'one' });
  await a.set('material', { summary: 'hello' });
  assert.deepEqual(await a.get('material'), { summary: 'hello' });
  assert.equal(await a.get('other material'), null);
  assert.equal(await createReviewCache({ store, secret: 'two' }).get('material'), null);
  // Altered data is refused, not shown.
  const [id, doc] = [...store.docs][0];
  store.docs.set(id, { ...doc, data: Buffer.from('tampered').toString('base64') });
  const e = console.error; console.error = () => {};
  try { assert.equal(await a.get('material'), null); } finally { console.error = e; }
});

test('reviews expire after the set number of days', async () => {
  let now = Date.now();
  const cache = createReviewCache({ store: fakeStore(), secret: 's', ttlDays: 30, now: () => now });
  await cache.set('m', { ok: true });
  now += 29 * 86_400_000;
  assert.deepEqual(await cache.get('m'), { ok: true });
  now += 2 * 86_400_000;
  assert.equal(await cache.get('m'), null);
});

test('with plans on, a cached review does not use up the allowance', () => withFakeAI(async (url, calls) => {
  const ai = service(url, { PLANS_ENABLED: 'true' }), user = { id: 'u1' };
  for (let i = 0; i < 5; i++) assert.equal((await review(ai, {}, user)).status, 200);
  assert.equal(calls(), 1);
  assert.equal((await ai.planStatus(user)).usage.analyze, 1);
  // Sign-in is still needed, even for a cached review.
  assert.equal((await review(ai, {}, null)).status, 401);
}));

test('REVIEW_CACHE=off sends every review to the AI', () => withFakeAI(async (url, calls) => {
  const ai = service(url, { REVIEW_CACHE: 'off' });
  await review(ai);
  await review(ai);
  assert.equal(calls(), 2);
}));
