// Monthly budget for the site's AI (AI_MONTHLY_BUDGET_USD): spending never passes it, and the AI pauses when
// it is used up. Uses a stand-in AI server on this computer that reports token counts, so nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year.';
const ANSWER = JSON.stringify({ agreement_type: 'Gym', summary: 'It renews.', clauses: [], not_addressed: [], costs: { term_months: null, term_quote: null, items: [] } });

// Every answer reports 10,000 input and 16,000 output tokens (the most a review answer can have):
// $0.0075 + $0.06 = $0.0675 at $0.75 / $3.75 per million.
const COST = 0.0675;
async function withFakeAI(run) {
  let calls = 0;
  const server = http.createServer((req, res) => {
    req.resume();
    req.on('end', () => {
      calls++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 10_000, completion_tokens: 16_000 }, choices: [{ message: { content: ANSWER }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, () => calls); } finally { server.close(); }
}

const service = (url, budget, extra = {}) => createAIService({
  AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_MONTHLY_BUDGET_USD: String(budget),
  AI_PRICE_INPUT_PER_M: '0.75', AI_PRICE_OUTPUT_PER_M: '3.75', AI_LIMIT_TOTAL: 'off', ANALYZE_LIMIT_PER_CLIENT: '1000', REVIEW_CACHE: 'off', ...extra
}, { parallelMaxChars: 0 });
const review = (ai, id = 'a') => ai.handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: id });

test('the AI pauses before the monthly budget would be passed, and never goes over it', () => withFakeAI(async (url, calls) => {
  const ai = service(url, 0.3); // $0.30: a few reviews, then the next one's worst case would not fit
  const errors = console.error; console.error = () => {};
  try {
    const results = [];
    for (let i = 0; i < 10; i++) results.push(await review(ai));
    const ok = results.filter(r => r.status === 200).length;
    assert.ok(ok >= 1 && ok * COST <= 0.3, `${ok} reviews ran, costing $${(ok * COST).toFixed(2)}`);
    const stopped = results.find(r => r.status !== 200);
    assert.equal(stopped.status, 503);
    assert.equal(stopped.body.code, 'site_budget_reached');
    assert.doesNotMatch(stopped.body.error, /\$|budget|dollar/i, 'visitors are not told about the budget');
    assert.equal(calls(), ok, 'a paused request never reaches the AI');
  } finally { console.error = errors; }
}));

test('requests at the same moment cannot pass the budget together', () => withFakeAI(async (url, calls) => {
  const ai = service(url, 0.3);
  const errors = console.error; console.error = () => {};
  try {
    const results = await Promise.all(Array.from({ length: 8 }, (_, i) => review(ai, `p${i}`)));
    const ok = results.filter(r => r.status === 200).length;
    assert.ok(ok >= 1 && ok * COST <= 0.3, `${ok} ran at once, costing $${(ok * COST).toFixed(2)}`);
    assert.equal(calls(), ok);
  } finally { console.error = errors; }
}));

test('with "off" there is no daily total, and without a budget nothing is metered', () => withFakeAI(async url => {
  const ai = createAIService({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', ANALYZE_LIMIT_PER_CLIENT: '1000' }, { parallelMaxChars: 0 });
  for (let i = 0; i < 30; i++) assert.equal((await review(ai)).status, 200);
}));

test('a reader\'s own key is never counted against the site\'s budget', () => withFakeAI(async url => {
  const ai = service(url, 0.01);
  const own = await ai.handle('analyze', { headers: { 'x-ai-provider': 'gemini', 'x-ai-key': 'their-key' }, body: { agreement: AGREEMENT }, clientId: 'a' });
  // The reader's key goes to Google's address, not the stand-in, so only the budget check matters here.
  assert.notEqual(own.body && own.body.code, 'site_budget_reached');
}));
