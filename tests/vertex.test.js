// The site's AI on Vertex AI: Google Cloud access tokens instead of an API key, and never offered to readers.
// Uses a stand-in AI server on this computer, so no Google Cloud usage. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createAIService } = require('../ai-service');
const { vertexBaseURL } = require('../google-token');

const AGREEMENT = 'Gym membership. You will pay $39.99 every month. This membership renews automatically each year.';
const ANSWER = JSON.stringify({ agreement_type: 'Gym', summary: 'It renews.', clauses: [], not_addressed: [], costs: { term_months: null, term_quote: null, items: [] } });

async function withFakeAI(run) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      seen.push({ path: req.url, auth: req.headers.authorization, model: JSON.parse(body).model });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'fake', choices: [{ message: { content: ANSWER }, finish_reason: 'stop' }] }));
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await run(`http://127.0.0.1:${server.address().port}`, seen); } finally { server.close(); }
}

test('the Vertex AI address is built from the project and location', () => {
  assert.equal(vertexBaseURL('my-proj'), 'https://aiplatform.googleapis.com/v1/projects/my-proj/locations/global/endpoints/openapi');
  assert.equal(vertexBaseURL('my-proj', 'us-central1'), 'https://us-central1-aiplatform.googleapis.com/v1/projects/my-proj/locations/us-central1/endpoints/openapi');
});

test('reviews on Vertex AI send a Google Cloud token and the Vertex model name', () => withFakeAI(async (url, seen) => {
  let calls = 0;
  const ai = createAIService({ AI_PROVIDER: 'vertex', FIREBASE_PROJECT_ID: 'p', AI_BASE_URL: url }, { googleToken: async () => { calls++; return 'token-1'; } });
  const result = await ai.handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'a' });
  assert.equal(result.status, 200);
  assert.equal(seen[0].auth, 'Bearer token-1');
  assert.equal(seen[0].model, 'google/gemini-3.8-flash');
  assert.equal(calls, 1);
  assert.equal(ai.health().serverAI.provider, 'vertex');
}));

test('readers cannot choose Vertex AI as their own key', () => {
  const ai = createAIService({ AI_PROVIDER: 'vertex', FIREBASE_PROJECT_ID: 'p' }, { googleToken: async () => 't' });
  assert.ok(!ai.health().providers.some(p => p.id === 'vertex'));
  assert.throws(() => ai.resolveRequestAI({ 'x-ai-provider': 'vertex', 'x-ai-key': 'k' }), /Unknown AI service/);
});

test('when Google Cloud credentials fail, readers get a plain message and keep their review count', async () => {
  const ai = createAIService({ AI_PROVIDER: 'vertex', FIREBASE_PROJECT_ID: 'p', ANALYZE_LIMIT_PER_CLIENT: '1' }, { googleToken: async () => { throw new Error('no credentials'); } });
  const original = console.error; console.error = () => {};
  try {
    for (let i = 0; i < 2; i++) {
      const result = await ai.handle('analyze', { headers: {}, body: { agreement: AGREEMENT }, clientId: 'a' });
      assert.equal(result.status, 503);
      assert.equal(result.body.code, 'site_ai_unavailable');
      assert.doesNotMatch(result.body.error, /\.env|credential|token/i);
    }
  } finally { console.error = original; }
});
