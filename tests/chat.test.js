// Questions about the agreement: answers come back as plain text and "- " lists (no markdown marks), a
// "doesn't say" opening is dropped when the answer then answers anyway, and the review notes are sent along.
// Uses a stand-in AI server; nothing is billed.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');

const AGREEMENT = 'Rental agreement. Rent is $1,200 a month. A late fee of $75 applies after the 5th.';
let reply;
async function withFakeAI(run) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      seen.push(JSON.parse(body));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', usage: { prompt_tokens: 10, completion_tokens: 10 }, choices: [{ message: { content: reply }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, seen); } finally { server.close(); }
}
const ask = (url, body) => createAIService({ AI_PROVIDER: 'gemini', AI_API_KEY: 'test', AI_BASE_URL: url, AI_LIMIT_TOTAL: 'off' })
  .handle('chat', { headers: {}, body: { agreement: AGREEMENT, question: 'Is it safe to proceed?', ...body }, clientId: 'ip' });

test('markdown marks are removed and lists use "- "', () => withFakeAI(async url => {
  reply = '## Answer\n**I can’t decide that for you.** The points that matter most:\n* "late fee of $75"\n* "Rent is $1,200 a month"';
  const r = await ask(url, {});
  assert.equal(r.body.answer, 'Answer\nI can’t decide that for you. The points that matter most:\n- "late fee of $75"\n- "Rent is $1,200 a month"');
}));

test('a "can\'t find that" opening is dropped when the answer goes on to answer', () => withFakeAI(async url => {
  reply = 'I can’t find that in the text you shared. I can’t decide whether to proceed for you, but these points matter most: the late fee of $75 after the 5th, and rent of $1,200 a month.';
  assert.match((await ask(url, {})).body.answer, /^I can’t decide whether to proceed/);
  reply = 'The agreement doesn’t say.';
  assert.equal((await ask(url, {})).body.answer, 'The agreement doesn’t say.', 'kept when it is the whole answer');
}));

test('the review notes go with the question, and the instructions ask for a direct, short answer', () => withFakeAI(async (url, seen) => {
  reply = 'Fine.';
  await ask(url, { context: 'Verdict: A few things to watch\n- Late fee: $75 after the 5th.' });
  const msgs = seen[0].messages;
  assert.match(msgs.at(-1).content, /REVIEW NOTES FROM CLEARTERMS[^\n]*\nVerdict: A few things to watch/);
  assert.match(msgs[0].content, /first sentence/);
  assert.match(msgs[0].content, /can’t decide that for them, then list the 2 or 3 points/);
  assert.match(msgs[0].content, /No headings, no bold/);
}));
