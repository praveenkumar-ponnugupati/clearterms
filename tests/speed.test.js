// Faster reviews: the quick first look arrives before the review is finished, every quote in it is checked,
// its cost counts toward the monthly budget, the thinking setting is sent (and dropped if a service refuses it),
// and each review's timings are recorded without the agreement text.
// Uses a stand-in AI server on this computer, so nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { parseGlance, GLANCE_SCHEMA } = require('../contract-analysis');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year. To cancel, send a letter to our office.';
const REVIEW = JSON.stringify({
  agreement_type: 'Gym', summary: 'A monthly gym membership.', verdict: { level: 'watch', headline: 'Fine if you cancel on time.' }, in_your_favor: [], scenarios: [], not_addressed: [],
  costs: { term_months: null, term_quote: null, items: [] },
  clauses: [{ category: 'renewal', risk: 'high', typical: true, title: 'Renews every year', plain_english: 'It renews.', why_it_matters: 'You keep paying.', how_to_avoid: 'Cancel in time.', quote: 'This membership renews automatically each year.', section: null, page: null, question_to_ask: 'How do I cancel?' }]
});
const GLANCE = JSON.stringify({
  verdict: { level: 'watch', headline: 'Fine if you cancel on time.' },
  topics: [
    { topic: 'renewal', status: 'watch', answer: 'Renews every year', quote: 'This membership renews automatically each year.' },
    { topic: 'costs', status: 'normal', answer: '$39.99 a month', quote: 'You will pay $39.99 every month.' },
    { topic: 'data', status: 'unusual', answer: 'Sells your data', quote: 'We sell all of your data to anyone.' },
    { topic: 'rights', status: 'not_mentioned', answer: '', quote: '' }
  ],
  in_your_favor: []
});

// Answers the quick look fast and the review slowly (streamed), like the real AI. Records each request.
async function withFakeAI(run, { rejectReasoning = false } = {}) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', async () => {
      const p = JSON.parse(body), name = p.response_format && p.response_format.json_schema && p.response_format.json_schema.name;
      seen.push({ name, reasoning: p.reasoning_effort, stream: Boolean(p.stream) });
      if (rejectReasoning && p.reasoning_effort) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end('{"error":{"message":"Unknown field reasoning_effort"}}'); return; }
      const usage = { prompt_tokens: 1000, completion_tokens: 500, completion_tokens_details: { reasoning_tokens: 200 } };
      if (!p.stream) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ model: 'fake', usage, choices: [{ message: { content: name === GLANCE_SCHEMA.name ? GLANCE : REVIEW }, finish_reason: 'stop' }] }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      await new Promise(r => setTimeout(r, 60)); // the review takes longer than the quick look
      for (let i = 0; i < REVIEW.length; i += 40) res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: REVIEW.slice(i, i + 40) } }] })}\n\n`);
      res.write(`data: ${JSON.stringify({ model: 'fake', usage, choices: [{ delta: {}, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`);
      res.end();
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, seen); } finally { server.close(); }
}
const metrics = [];
const service = (url, extra = {}) => createAIService({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', REVIEW_CACHE: 'off', ...extra },
  { parallelMaxChars: 0, quotaStore: { take: async () => true, takeTotal: async () => true, recordMetric: async m => { metrics.push(m); } } });
const quiet = async fn => { const l = console.log, e = console.error; console.log = () => {}; console.error = () => {}; try { return await fn(); } finally { console.log = l; console.error = e; } };

test('the quick look arrives first, and only with checked quotes', () => withFakeAI(async (url, seen) => {
  const events = [];
  const r = await quiet(() => service(url).handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'ip', onEvent: e => events.push(e) }));
  assert.equal(r.status, 200);
  assert.equal(events[0].type, 'glance');
  const glance = events[0];
  assert.deepEqual(glance.verdict, { level: 'watch', headline: 'Fine if you cancel on time.' });
  assert.deepEqual(glance.topics.map(t => t.topic), ['renewal', 'costs', 'rights'], 'the topic with a made up quote is left out');
  assert.ok(events.findIndex(e => e.type === 'point') > 0);
  assert.equal(seen.length, 2);
}));

test('the quick look counts toward the cost, and the thinking setting is sent', () => withFakeAI(async (url, seen) => {
  metrics.length = 0;
  await quiet(() => service(url, { AI_MONTHLY_BUDGET_USD: '10', AI_PRICE_INPUT_PER_M: '1', AI_PRICE_OUTPUT_PER_M: '10' }).handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'ip', onEvent: () => {} }));
  // Two calls of 1000 input and 500 + 200 output tokens each.
  assert.equal(metrics[0].costUsd.toFixed(4), (2 * (1000 * 1 + 700 * 10) / 1e6).toFixed(4));
  assert.deepEqual(seen.map(x => [x.name, x.reasoning]).sort(), [['agreement_glance', 'low'], ['agreement_review', 'medium']]);
}));

test('each review records its timings and token counts, never the text', () => withFakeAI(async url => {
  metrics.length = 0;
  await quiet(() => service(url).handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'ip', onEvent: () => {} }));
  const m = metrics[0];
  for (const k of ['ms', 'firstTextMs', 'firstPointMs', 'quickLookMs', 'inputTokens', 'outputTokens', 'thinkingTokens', 'points', 'chars']) assert.equal(typeof m[k], 'number', k);
  assert.ok(!JSON.stringify(m).includes('Gym') && !JSON.stringify(m).includes('renews'));
}));

test('a service that refuses the thinking setting is asked again without it', () => withFakeAI(async (url, seen) => {
  const r = await quiet(() => service(url).handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'ip' }));
  assert.equal(r.status, 200);
  assert.deepEqual(seen.map(x => x.reasoning), ['medium', undefined]);
}, { rejectReasoning: true }));

test('a broken quick look never breaks the review', () => {
  assert.throws(() => parseGlance('not json', AGREEMENT));
  const g = parseGlance(JSON.stringify({ verdict: { level: 'safe' }, topics: [{ topic: 'gold', status: 'normal' }, { topic: 'costs', status: 'normal', answer: 'x', quote: 'You will pay $39.99 every month.' }, { topic: 'costs', status: 'watch', answer: 'y', quote: 'You will pay $39.99 every month.' }] }), AGREEMENT);
  assert.equal(g.verdict, null);
  assert.deepEqual(g.topics.map(t => t.answer), ['x'], 'unknown topics and repeats are dropped');
});
