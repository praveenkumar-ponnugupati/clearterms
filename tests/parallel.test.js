// Parallel review (agreements up to about 15 pages): 7 topic requests plus a verdict part and a details part at the same time,
// merged into one review. Checks that all 8 go out together with the same opening (so the AI service can reuse
// what it read), that the merge keeps each point once, that a failed part falls back to one full review, and
// that long agreements and readers' own keys keep the single review. Uses a stand-in AI server; nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { TOPIC_TASKS } = require('../contract-analysis');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year. To cancel, send a letter to our office 30 days before renewal. A cancellation fee of $50 applies if you cancel in the first year.';
const clause = (title, quote, risk = 'review') => ({ category: 'rights', risk, typical: true, title, plain_english: 'x', why_it_matters: 'x', how_to_avoid: null, quote, section: null, page: null, question_to_ask: 'x' });
const FEE = 'A cancellation fee of $50 applies if you cancel in the first year.';
const TOPICS = {
  costs: { status: 'watch', answer: '$39.99 a month, $50 to cancel early', clauses: [clause('Monthly fee', 'You will pay $39.99 every month.', 'info'), clause('Early cancellation fee', FEE, 'high')] },
  renewal: { status: 'watch', answer: 'Renews every year', clauses: [clause('Renews every year', 'This membership renews automatically each year.', 'high')] },
  cancel: { status: 'watch', answer: 'By letter, 30 days ahead', clauses: [clause('Cancel by letter', 'To cancel, send a letter to our office 30 days before renewal.'), clause('Fee to cancel early', FEE, 'high')] },
  deadlines: { status: 'watch', answer: '30 days before renewal', clauses: [] },
  data: { status: 'not_mentioned', answer: '', clauses: [] },
  rights: { status: 'not_mentioned', answer: '', clauses: [] },
  must_do: { status: 'normal', answer: 'Pay monthly', clauses: [clause('Invented duty', 'You must clean the gym every day.')] }
};
const OVERVIEW = { agreement_type: 'Gym membership', summary: 'A gym membership that renews every year.', verdict: { level: 'watch', headline: 'Fine if you cancel in time.' }, in_your_favor: [], scenarios: [], not_addressed: [], costs: { term_months: null, term_quote: null, items: [] } };
const SINGLE = JSON.stringify({ ...OVERVIEW, clauses: [clause('Renews every year', 'This membership renews automatically each year.', 'high')] });

async function withFakeAI(run, { failTopic = null } = {}) {
  const seen = [];
  let inFlight = 0, maxInFlight = 0;
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', async () => {
      const p = JSON.parse(body), name = p.response_format.json_schema.name;
      const topic = name === 'agreement_topic' ? Object.keys(TOPIC_TASKS).find(k => p.messages.at(-1).content.includes(TOPIC_TASKS[k])) : null;
      seen.push({ name, topic, opening: JSON.stringify(p.messages.slice(0, 2)), reasoning: p.reasoning_effort });
      maxInFlight = Math.max(maxInFlight, ++inFlight);
      await new Promise(r => setTimeout(r, topic === 'cancel' ? 40 : 10));
      inFlight--;
      if (topic && topic === failTopic) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ choices: [{ message: { content: 'not json' } }], usage: { prompt_tokens: 1, completion_tokens: 1 } })); return; }
      const { agreement_type, summary, verdict, in_your_favor, ...details } = OVERVIEW;
      const content = name === 'agreement_verdict' ? JSON.stringify({ agreement_type, summary, verdict, in_your_favor }) : name === 'agreement_details' ? JSON.stringify(details) : topic ? JSON.stringify(TOPICS[topic]) : name === 'agreement_glance' ? JSON.stringify({ verdict: OVERVIEW.verdict, topics: [], in_your_favor: [] }) : SINGLE;
      if (p.stream) {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content } }], usage: { prompt_tokens: 100, completion_tokens: 50 } })}\n\ndata: [DONE]\n\n`);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 100, completion_tokens: 50 }, choices: [{ message: { content }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, seen, () => maxInFlight); } finally { server.close(); }
}
const metrics = [];
const service = (url, extra = {}) => createAIService({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', REVIEW_CACHE: 'off', ...extra },
  { quotaStore: { take: async () => true, takeTotal: async () => true, recordMetric: async m => { metrics.push(m); } } });
const quiet = async fn => { const l = console.log, e = console.error; console.log = () => {}; console.error = () => {}; try { return await fn(); } finally { console.log = l; console.error = e; } };
const review = (ai, onEvent, extra = {}) => quiet(() => ai.handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'ip', onEvent, ...extra }));

test('all 9 parts go out at once, with the same opening', () => withFakeAI(async (url, seen, maxInFlight) => {
  const r = await review(service(url));
  assert.equal(r.status, 200);
  assert.equal(seen.length, 9);
  assert.equal(maxInFlight(), 9, 'all 9 were waiting at the same time');
  assert.deepEqual(seen.filter(x => x.topic).map(x => x.topic).sort(), Object.keys(TOPIC_TASKS).sort());
  assert.equal(new Set(seen.map(x => x.opening)).size, 1, 'instructions and agreement are the same in every part');
  assert.ok(seen.every(x => x.reasoning === 'low'), 'every part thinks at low');
  assert.deepEqual(seen.filter(x => !x.topic).map(x => x.name).sort(), ['agreement_details', 'agreement_verdict']);
  assert.equal(r.body.meta.mode, 'parallel');
}));

test('the parts are merged into one review, each point once and checked', () => withFakeAI(async url => {
  const events = [];
  const r = await review(service(url), e => events.push(e));
  const titles = r.body.clauses.map(c => c.title);
  assert.equal(r.body.clauses.filter(c => c.quote === FEE).length, 1, 'a point found by two topics is kept once');
  assert.ok(!titles.includes('Invented duty'), 'a point whose quote is not in the agreement is left out');
  assert.equal(r.body.clauses[0].risk, 'high', 'most serious first');
  assert.equal(r.body.clauses.find(c => c.title === 'Renews every year').category, 'renewal');
  assert.deepEqual(r.body.verdict, OVERVIEW.verdict, 'the verdict comes from the verdict part');
  assert.equal(r.body.summary, OVERVIEW.summary);
  assert.ok(r.body.costs && Array.isArray(r.body.costs.items) && Array.isArray(r.body.scenarios), 'costs and scenarios come from the details part');
  assert.equal(r.body.topics.find(t => t.topic === 'data').status, 'not_mentioned');
  // Streamed: each topic as it finishes, its points without repeats, and the summary.
  assert.equal(events.filter(e => e.type === 'topic').length, 7);
  const sent = events.filter(e => e.type === 'point').map(e => e.clause.quote);
  assert.equal(new Set(sent).size, sent.length);
  assert.ok(events.some(e => e.type === 'summary'));
  assert.equal(events.filter(e => e.type === 'topic').at(-1).topic, 'cancel', 'each topic is sent when it finishes; the slowest (cancel) comes last');
}));

test('if a part fails, one full review is done instead and the page is told to start again', () => withFakeAI(async (url, seen) => {
  const events = [];
  const r = await review(service(url), e => events.push(e.type));
  assert.equal(r.status, 200);
  assert.ok(events.includes('restart'));
  assert.equal(r.body.meta.mode, 'single-fallback');
  assert.ok(seen.some(x => x.name === 'agreement_review'));
}, { failTopic: 'rights' }));

test('every part counts toward the cost', () => withFakeAI(async url => {
  metrics.length = 0;
  await review(service(url, { AI_MONTHLY_BUDGET_USD: '10', AI_PRICE_INPUT_PER_M: '1', AI_PRICE_OUTPUT_PER_M: '10' }));
  assert.equal(metrics[0].costUsd.toFixed(6), (9 * (100 * 1 + 50 * 10) / 1e6).toFixed(6));
  assert.equal(metrics[0].inputTokens, 900);
  assert.equal(Object.keys(metrics[0].partsMs).length, 9);
}));

test('a long agreement keeps the single review with the quick look', () => withFakeAI(async (url, seen) => {
  const long = (AGREEMENT + ' ').repeat(Math.ceil(46_000 / AGREEMENT.length));
  const r = await quiet(() => service(url).handle('analyze', { headers: {}, body: { agreement: long }, clientId: 'ip', onEvent: () => {} }));
  assert.equal(r.body.meta.mode, 'single');
  assert.deepEqual(seen.map(x => x.name).sort(), ['agreement_glance', 'agreement_review']);
}));
