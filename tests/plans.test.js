// Subscription plans (plans.js, PLANS_ENABLED=true): the site's AI needs an account, each plan has a monthly
// allowance and a longest document, failed requests are not counted, and nobody can pick their own plan.
// Uses a stand-in AI server on this computer, so nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { PLANS, effectivePlan, parseOverrides, resetsOn, maxChars } = require('../plans');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year.';
const ANSWER = JSON.stringify({ agreement_type: 'Gym', summary: 'It renews.', clauses: [], not_addressed: [], costs: { term_months: null, term_quote: null, items: [] } });

async function withFakeAI(run, { fail = false } = {}) {
  let calls = 0;
  const server = http.createServer((req, res) => {
    req.resume();
    req.on('end', () => {
      calls++;
      if (fail) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end('{"error":{"message":"down"}}'); return; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 100, completion_tokens: 100 }, choices: [{ message: { content: ANSWER }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, () => calls); } finally { server.close(); }
}

const service = (url, extra = {}, options = {}) => createAIService({
  AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off', PLANS_ENABLED: 'true', REVIEW_CACHE: 'off', ...extra
}, { parallelMaxChars: 0, ...options });
const ask = (ai, kind, user, agreement = AGREEMENT) => ai.handle(kind, { headers: {}, body: { agreement, question: 'Does it renew?' }, clientId: 'ip', user });
const quiet = async fn => { const e = console.error; console.error = () => {}; try { return await fn(); } finally { console.error = e; } };

test('with plans on, the site AI needs a signed-in account', () => withFakeAI(async (url, calls) => {
  const r = await ask(service(url), 'analyze', null);
  assert.equal(r.status, 401);
  assert.equal(r.body.code, 'signin_required');
  assert.equal(calls(), 0);
}));

test('Free allows 3 reviews a month, then stops before the AI is called', () => withFakeAI(async (url, calls) => {
  const ai = service(url), user = { id: 'u1' };
  for (let i = 0; i < 3; i++) assert.equal((await ask(ai, 'analyze', user)).status, 200);
  const r = await ask(ai, 'analyze', user);
  assert.equal(r.status, 429);
  assert.equal(r.body.code, 'plan_limit_reached');
  assert.equal(r.body.resetsOn, resetsOn());
  assert.equal(calls(), 3);
  // Questions have their own allowance, and other accounts are not affected.
  assert.equal((await ask(ai, 'chat', user)).status, 200);
  assert.equal((await ask(ai, 'analyze', { id: 'u2' })).status, 200);
  const status = await ai.planStatus(user);
  assert.deepEqual(status.usage, { analyze: 3, chat: 1 });
  assert.equal(status.current, 'free');
}));

test('a document longer than the plan allows is refused without counting', () => withFakeAI(async (url, calls) => {
  const ai = service(url), user = { id: 'u1' };
  const long = 'You will pay $10 every month. '.repeat(Math.ceil((maxChars(PLANS.free) + 10) / 30));
  const r = await ask(ai, 'analyze', user, long);
  assert.equal(r.status, 413);
  assert.equal(r.body.code, 'plan_page_limit');
  assert.equal(calls(), 0);
  assert.equal((await ai.planStatus(user)).usage.analyze, 0);
}));

test('a review that fails is not counted', () => withFakeAI(async url => {
  const ai = service(url), user = { id: 'u1' };
  const r = await quiet(() => ask(ai, 'analyze', user));
  assert.notEqual(r.status, 200);
  assert.equal((await ai.planStatus(user)).usage.analyze, 0);
}, { fail: true }));

test('the stored plan sets the allowance; test accounts can be given a plan by id', () => withFakeAI(async url => {
  const store = { getPlan: async uid => (uid === 'paid' ? { plan: 'plus', status: 'active' } : null) };
  const ai = service(url, { PLAN_OVERRIDES: 'tester:pro, bad:gold' }, { quotaStore: store });
  assert.equal((await ai.planStatus({ id: 'paid' })).current, 'plus');
  assert.equal((await ai.planStatus({ id: 'tester' })).current, 'pro');
  assert.equal((await ai.planStatus({ id: 'bad' })).current, 'free');
  assert.equal((await ai.planStatus({ id: 'someone' })).current, 'free');
}));

test('a cancelled or expired plan falls back to Free', () => {
  assert.equal(effectivePlan({ plan: 'pro', status: 'canceled' }).id, 'free');
  assert.equal(effectivePlan({ plan: 'pro', status: 'active', currentPeriodEnd: '2020-01-01' }).id, 'free');
  assert.equal(effectivePlan({ plan: 'pro', status: 'active', currentPeriodEnd: '2999-01-01' }).id, 'pro');
  assert.equal(effectivePlan({ plan: 'enterprise' }).id, 'free');
  assert.equal(parseOverrides('a:pro,b:,c:nope').size, 1);
});

test('with plans off, nothing changes: guests can use the daily allowance', () => withFakeAI(async url => {
  const ai = service(url, { PLANS_ENABLED: 'false' });
  assert.equal((await ask(ai, 'analyze', null)).status, 200);
  assert.equal(ai.health().plans.enabled, false);
}));
