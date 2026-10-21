// Check the AI connection from the terminal, without the browser.
//   node --env-file=.env try-ai.js --models          list models your key can use
//   node --env-file=.env try-ai.js agreement.txt     review one agreement and print the result
const fs = require('node:fs');
const { chatCompletion, listModels } = require('./llm-adapter');
const { ANALYSIS_SCHEMA, CATEGORIES, buildAnalyzeMessages, parseAnalysis } = require('./contract-analysis');

const AI = {
  provider: process.env.AI_PROVIDER || 'gemini',
  model: process.env.AI_MODEL || '',
  baseURL: process.env.AI_BASE_URL || '',
  apiKey: process.env.AI_API_KEY || process.env[`${(process.env.AI_PROVIDER || 'gemini').toUpperCase()}_API_KEY`] || ''
};

async function main() {
  const arg = process.argv[2];
  if (!arg) return console.log('Usage: node --env-file=.env try-ai.js --models | <agreement.txt>');
  if (arg === '--models') return console.log((await listModels(AI)).join('\n'));

  const agreement = fs.readFileSync(arg, 'utf8');
  const started = Date.now();
  const result = await chatCompletion({ ...AI, messages: buildAnalyzeMessages(agreement), schema: ANALYSIS_SCHEMA, maxTokens: 16000, timeoutMs: 180_000 });
  const a = parseAnalysis(result.text, agreement);
  console.log(`${a.agreementType}: ${a.summary}\n`);
  for (const c of a.clauses) console.log(`[${c.risk}] ${CATEGORIES[c.category]} | ${c.title}${c.page ? ` (p.${c.page})` : ''}\n    "${c.quote.slice(0, 140)}"`);
  if (a.unverifiedClauses.length) console.log(`\n${a.unverifiedClauses.length} clause(s) dropped because the quote was not found in the text:\n` + a.unverifiedClauses.map(c => `  - ${c.title}`).join('\n'));
  if (a.notAddressed.length) console.log(`\nNot addressed: ${a.notAddressed.join('; ')}`);
  console.log(`\nmodel ${result.model}, ${((Date.now() - started) / 1000).toFixed(1)}s, tokens: ${JSON.stringify(result.usage)}`);
}

main().catch(err => { console.error(`${err.name}: ${err.message}${err.detail ? ` (${err.detail})` : ''}`); process.exit(1); });
