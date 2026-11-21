// The page never shows dashes used as punctuation in its own wording or in the AI's explanations and answers.
// Quotes copied from the agreement stay exactly as written. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { cleanDashes, parseAnalysis } = require('../contract-analysis');

test('AI text: dashes become commas, ranges keep a hyphen', () => {
  const cases = {
    'You pay $50 — even if you cancel early.': 'You pay $50, even if you cancel early.',
    'The fee—$15—applies monthly.': 'The fee, $15, applies monthly.',
    'Notice of 10–30 days.': 'Notice of 10-30 days.',
    'Cancel anytime -- but call first.': 'Cancel anytime, but call first.',
    'It renews automatically —.': 'It renews automatically.',
    '— Late fee applies': 'Late fee applies',
    '* — Late fee applies': '* Late fee applies',
    '提前解约——需支付违约金。': '提前解约，需支付违约金。',
    'Answer.\n\n---\n\nAsk them this.': 'Answer.\n\nAsk them this.',
    'A well-known check-in time stays.': 'A well-known check-in time stays.'
  };
  for (const [input, want] of Object.entries(cases)) assert.equal(cleanDashes(input), want, input);
});

test('a review has no dashes except inside verified quotes', () => {
  const agreement = 'Membership renews monthly — unless you cancel in writing.';
  const answer = JSON.stringify({
    agreement_type: 'Gym membership — monthly', summary: 'It renews — every month.', not_addressed: ['Refunds — not mentioned'],
    clauses: [{ category: 'renewal', risk: 'review', title: 'Auto renewal — monthly', plain_english: 'It renews -- monthly.',
      why_it_matters: 'You keep paying — unless you cancel.', quote: 'Membership renews monthly — unless you cancel in writing.', section: null, page: null, question_to_ask: 'How do I cancel — by email?' }]
  });
  const r = parseAnalysis(answer, agreement);
  const c = r.clauses[0];
  assert.ok(c, 'quote with a dash still verifies');
  assert.equal(c.quote, 'Membership renews monthly — unless you cancel in writing.');
  const shown = [r.agreementType, r.summary, ...r.notAddressed, c.title, c.plainEnglish, c.whyItMatters, c.question].join(' ');
  assert.doesNotMatch(shown, /[—–]|--/);
});

test('the page wording has no em dash, en dash, or "--"', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  // Visible text and the strings scripts put on the page, ignoring CSS variables, comments and the RTF reader.
  const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/emdash:'—',endash:'–'/, '').replace(/\[A-Z0-9 ,&'\(\)\/–-\]/, '');
  const strings = text.match(/'[^'\n]*'|"[^"\n]*"|>[^<]+</g) || [];
  const bad = strings.filter(s => /[—–]|\s--\s|\w--\w/.test(s) && !/--- PAGE|skipChars--/.test(s));
  assert.deepEqual(bad, []);
});
