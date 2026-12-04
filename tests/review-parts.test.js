// The calmer review: the verdict level, "normal or unusual" and how to avoid each point, terms in the
// reader's favor, and "if you..." scenarios. Benefits and scenarios are shown only when their quote is
// really in the agreement, like every point.
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAnalysis, ANALYSIS_SCHEMA, VERDICTS } = require('../contract-analysis');

const AGREEMENT = 'Annual Fee: None. Late Payment Penalty Fee: Up to $40. We will not charge you interest on new purchases, provided you have paid your previous balance in full by the due date each month.';
const base = {
  agreement_type: 'Credit card', summary: 'A credit card.', not_addressed: [],
  costs: { term_months: null, term_quote: null, items: [] },
  clauses: [{ category: 'costs', risk: 'review', typical: true, title: 'Late fee', plain_english: 'Paying late costs up to $40.', why_it_matters: 'It adds up.', how_to_avoid: 'Pay on time.', quote: 'Late Payment Penalty Fee: Up to $40.', section: null, page: null, question_to_ask: 'Is there a grace period?' }],
  verdict: { level: 'watch', headline: 'Low cost if you pay in full each month.' },
  in_your_favor: [{ text: 'No annual fee', quote: 'Annual Fee: None.' }],
  scenarios: [{ situation: 'If you pay in full each month', outcome: 'No interest on new purchases.', quote: 'We will not charge you interest on new purchases' }]
};
const parse = over => parseAnalysis(JSON.stringify({ ...base, ...over }), AGREEMENT);

test('the AI is asked for every new part', () => {
  const req = ANALYSIS_SCHEMA.schema.required;
  for (const k of ['verdict', 'in_your_favor', 'scenarios']) assert.ok(req.includes(k), k);
  const clause = ANALYSIS_SCHEMA.schema.properties.clauses.items.required;
  assert.ok(clause.includes('typical') && clause.includes('how_to_avoid'));
  assert.deepEqual(ANALYSIS_SCHEMA.schema.properties.verdict.properties.level.enum, VERDICTS);
});

test('verdict, benefits, scenarios and tips come through', () => {
  const r = parse({});
  assert.deepEqual(r.verdict, { level: 'watch', headline: 'Low cost if you pay in full each month.' });
  assert.equal(r.inYourFavor[0].text, 'No annual fee');
  assert.equal(r.scenarios[0].outcome, 'No interest on new purchases.');
  assert.equal(r.clauses[0].typical, true);
  assert.equal(r.clauses[0].avoid, 'Pay on time.');
});

test('a benefit or scenario whose words are not in the agreement is left out', () => {
  const r = parse({
    in_your_favor: [{ text: 'Free flights', quote: 'You get free flights every year forever.' }, { text: 'No annual fee', quote: 'Annual Fee: None.' }],
    scenarios: [{ situation: 'If you travel', outcome: 'You earn miles.', quote: 'Earn 5 miles per dollar on every trip.' }]
  });
  assert.deepEqual(r.inYourFavor.map(x => x.text), ['No annual fee']);
  assert.deepEqual(r.scenarios, []);
});

test('an unknown verdict or missing parts never break the review', () => {
  const r = parse({ verdict: { level: 'safe', headline: 'Sign it.' }, in_your_favor: undefined, scenarios: 'none' });
  assert.equal(r.verdict, null);
  assert.deepEqual(r.inYourFavor, []);
  assert.deepEqual(r.scenarios, []);
  const old = parseAnalysis(JSON.stringify({ agreement_type: 'X', summary: 'Y', clauses: base.clauses.map(({ typical, how_to_avoid, ...c }) => c), not_addressed: [], costs: base.costs }), AGREEMENT);
  assert.equal(old.clauses[0].typical, null);
  assert.equal(old.clauses[0].avoid, null);
});

test('at most 4 benefits and 3 scenarios, and no dashes in the AI\'s wording', () => {
  const fav = Array.from({ length: 6 }, () => ({ text: 'No annual fee — at all', quote: 'Annual Fee: None.' }));
  const sc = Array.from({ length: 5 }, () => base.scenarios[0]);
  const r = parse({ in_your_favor: fav, scenarios: sc });
  assert.equal(r.inYourFavor.length, 4);
  assert.equal(r.scenarios.length, 3);
  assert.doesNotMatch(r.inYourFavor[0].text, /—/);
});

test('how to cancel and "ask them to change it" come through, only with words from the agreement', () => {
  const clause = { ...base.clauses[0], typical: false, change_request: 'Ask them to lower the fee. If not, ask for one free late payment a year.' };
  const r = parse({ clauses: [clause], how_to_cancel: { steps: ['Pay the balance', 'Call to close the account', '', 'x', 'y', 'z'], quote: 'Late Payment Penalty Fee: Up to $40.' } });
  assert.equal(r.clauses[0].change, 'Ask them to lower the fee. If not, ask for one free late payment a year.');
  assert.deepEqual(r.howToCancel.steps, ['Pay the balance', 'Call to close the account', 'x', 'y'], 'at most 4 steps, empty ones left out');
  assert.equal(parse({ how_to_cancel: { steps: ['Email us'], quote: 'Cancel anytime by email to support.' } }).howToCancel, null, 'steps whose quote is not in the agreement are not shown');
  assert.equal(parse({ how_to_cancel: { steps: [], quote: '' } }).howToCancel, null);
  assert.equal(parse({}).clauses[0].change, null);
  const req = ANALYSIS_SCHEMA.schema;
  assert.ok(req.required.includes('how_to_cancel') && req.properties.clauses.items.required.includes('change_request'));
});
