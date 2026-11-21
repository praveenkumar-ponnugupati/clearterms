// Offline tests for the quote check and language handling in contract-analysis.js.
// No AI calls, no network, no keys. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAnalysis, resolveLanguage, buildAnalyzeMessages, LANGUAGES } = require('../contract-analysis');

// Run one quote through the same check the AI's answer goes through.
function check(agreement, quote) {
  const answer = JSON.stringify({ clauses: [{ category: 'renewal', risk: 'review', title: 'Test', quote }] });
  const result = parseAnalysis(answer, agreement);
  return result.clauses[0] || null;
}

test('quotes match in every script the samples use', () => {
  const cases = {
    English: ['A late fee of $15 applies to any payment more than 10 days late.', 'A late fee of $15 applies'],
    Spanish: ['La membresía se renueva automáticamente cada mes.', 'La membresía se renueva automáticamente cada mes.'],
    Portuguese: ['A assinatura é renovada automaticamente.', 'A assinatura é renovada automaticamente.'],
    Russian: ['Абонентская плата 2500 рублей.\nДоговор продлевается автоматически.', 'Договор продлевается автоматически.'],
    Hindi: ['मासिक शुल्क ₹999 है।\nअनुबंध स्वतः नवीनीकृत होता है।', 'अनुबंध स्वतः नवीनीकृत होता है।'],
    Tamil: ['மாதக் கட்டணம் ₹499.\nஒப்பந்தம் தானாக புதுப்பிக்கப்படும்.', 'ஒப்பந்தம் தானாக புதுப்பிக்கப்படும்.'],
    Bengali: ['মাসিক ফি ৫০০ টাকা।\nচুক্তি স্বয়ংক্রিয়ভাবে নবায়ন হয়।', 'চুক্তি স্বয়ংক্রিয়ভাবে নবায়ন হয়।'],
    Urdu: ['ماہانہ فیس 500 روپے ہے۔\nمعاہدہ خود بخود تجدید ہوتا ہے۔', 'معاہدہ خود بخود تجدید ہوتا ہے۔'],
    Japanese: ['本契約は自動的に更新されます。', '本契約は自動的に更新されます。'],
    Thai: ['สัญญานี้ต่ออายุโดยอัตโนมัติ', 'สัญญานี้ต่ออายุโดยอัตโนมัติ']
  };
  for (const [name, [agreement, quote]] of Object.entries(cases)) {
    assert.ok(check(agreement, quote), `${name} quote should match`);
  }
});

test('short Chinese quotes match (a whole clause can be under 12 characters)', () => {
  assert.ok(check('月费为人民币99元。合同自动续约。', '合同自动续约。'));
});

test('Chinese quotes match when PDF extraction adds spaces or line breaks', () => {
  assert.ok(check('月费99元。合同自动\n续约，除非您提前三十天通知。', '合同自动续约，除非您提前三十天通知。'), 'line break mid-sentence');
  assert.ok(check('合 同 自 动 续 约 。', '合同自动续约。'), 'spaces between characters');
});

test('French « » and Chinese 「」 count as quotation marks', () => {
  assert.ok(check('Le contrat est dit « à durée indéterminée ».', 'Le contrat est dit "à durée indéterminée".'));
  assert.ok(check('本合約稱為「自動續約條款」，每月收費。', '本合約稱為“自動續約條款”'));
});

test('invented and too-short quotes are still rejected', () => {
  assert.equal(check('月费为人民币99元。', '合同自动续约。'), null, 'invented Chinese quote');
  assert.equal(check('合同自动续约。', '合同'), null, 'two Chinese characters');
  assert.equal(check('A late fee applies.', 'late fee'), null, 'two English words');
  assert.equal(check('A late fee applies.', 'Alatefee applies'), null, 'spaces between English words still matter');
});

test('the page number is found for a Chinese quote', () => {
  const clause = check('--- PAGE 1 ---\n月费99元。\n--- PAGE 2 ---\n合 同 自 动\n续 约 。', '合同自动续约。');
  assert.equal(clause.page, 2);
});

test('browser language codes map to supported languages', () => {
  const expected = { es: 'es', 'zh-CN': 'zh-Hans', zh: 'zh-Hans', 'zh-TW': 'zh-Hant', 'zh-HK': 'zh-Hant', 'pt-BR': 'pt', 'fr-CA': 'fr', EN: 'en', 'hi-IN': 'hi', ta: 'ta', qu: 'en', '': 'en', xx: 'en' };
  for (const [code, want] of Object.entries(expected)) assert.equal(resolveLanguage(code), want, code);
  assert.equal(resolveLanguage(undefined), 'en');
});

test('all 18 languages are offered and reach the AI instructions', () => {
  assert.equal(Object.keys(LANGUAGES).length, 18);
  for (const [code, name] of Object.entries(LANGUAGES)) {
    const system = buildAnalyzeMessages('text', code)[0].content;
    if (code === 'en') assert.doesNotMatch(system, /Write every field except/);
    else assert.match(system, new RegExp(`in ${name.replace(/[()]/g, '\\$&')}`), code);
  }
});
