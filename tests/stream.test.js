// Streamed reviews: points reach the page as the AI writes them, each one checked against the agreement first.
// Uses a stand-in AI server on this computer, so no AI quota is used. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createApp } = require('../app');
const { readPartial } = require('../contract-analysis');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year. To cancel, send a letter to our office.';
const ANSWER = JSON.stringify({
  agreement_type: 'Gym membership',
  summary: 'You pay every month and it renews by itself.',
  clauses: [
    { category: 'renewal', risk: 'high', title: 'Renews by itself', plain_english: 'It renews.', why_it_matters: 'You keep paying.', quote: 'This membership renews automatically each year.', section: null, page: null, question_to_ask: 'How do I stop it?' },
    { category: 'rights', risk: 'high', title: 'Made up point', plain_english: 'x', why_it_matters: 'x', quote: 'You give up every right you have forever.', section: null, page: null, question_to_ask: 'x' },
    { category: 'cancel', risk: 'review', title: 'Cancel by letter', plain_english: 'Send a letter.', why_it_matters: 'It takes time.', quote: 'To cancel, send a letter to our office.', section: null, page: null, question_to_ask: 'Can I cancel online?' }
  ],
  not_addressed: [],
  costs: { term_months: null, term_quote: null, items: [{ label: 'Monthly fee', amount: 39.99, currency: 'USD', period: 'month', kind: 'regular', condition: null, starts_month: null, ends_month: null, quote: 'You will pay $39.99 every month.' }] }
});

// An OpenAI style AI server that sends ANSWER in small pieces.
function fakeAI() {
  return http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', async () => {
      const payload = JSON.parse(body);
      if (!payload.stream) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ model: 'fake', choices: [{ message: { content: ANSWER }, finish_reason: 'stop' }] }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      for (let i = 0; i < ANSWER.length; i += 37) {
        res.write(`data: ${JSON.stringify({ model: 'fake', choices: [{ delta: { content: ANSWER.slice(i, i + 37) } }] })}\n\n`);
        await new Promise(r => setImmediate(r));
      }
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`);
      res.end();
    });
  });
}

const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));

async function withServers(run) {
  const ai = fakeAI();
  const aiPort = await listen(ai);
  const app = createApp({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: `http://127.0.0.1:${aiPort}` }, { port: 1, parallelMaxChars: 0 });
  const site = http.createServer(async (req, res) => { if (!(await app.handle(req, res))) app.send(res, 404, {}); });
  const port = await listen(site);
  try { await run(body => fetch(`http://127.0.0.1:${port}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:1' }, body: JSON.stringify(body) })); }
  finally { ai.close(); site.close(); }
}

test('finished points are read from an answer that is still being written', () => {
  const half = ANSWER.slice(0, ANSWER.indexOf('Made up point'));
  const p = readPartial(half);
  assert.equal(p.summary, 'You pay every month and it renews by itself.');
  assert.deepEqual(p.clauses.map(c => c.title), ['Renews by itself'], 'the unfinished second point is not read yet');
  assert.deepEqual(readPartial('{"agreement_type":"Gym","summ').clauses, []);
  assert.equal(readPartial('{"agreement_type":"Gym","summary":"Half a sent').summary, null);
});

test('a streamed review sends the summary, then each checked point, then the full review', () => withServers(async post => {
  const res = await post({ agreement: AGREEMENT, stream: true });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /ndjson/);
  const events = (await res.text()).trim().split('\n').map(line => JSON.parse(line));
  assert.deepEqual(events.map(e => e.type), ['summary', 'point', 'point', 'done']);
  assert.equal(events[0].summary, 'You pay every month and it renews by itself.');
  assert.deepEqual(events.filter(e => e.type === 'point').map(e => e.clause.title), ['Renews by itself', 'Cancel by letter'], 'a point whose quote is not in the agreement is never sent');
  const review = events.at(-1).review;
  assert.equal(review.clauses.length, 2);
  assert.equal(review.unverifiedClauses.length, 1);
  assert.equal(review.costs.items[0].amount, 39.99);
}));

test('without stream the review is one JSON answer, as before', () => withServers(async post => {
  const res = await post({ agreement: AGREEMENT });
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.equal((await res.json()).clauses.length, 2);
}));

test('problems found before the review starts get a normal error status', () => withServers(async post => {
  const res = await post({ agreement: '', stream: true });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /agreement text/);
}));
