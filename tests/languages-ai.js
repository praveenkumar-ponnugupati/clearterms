// Real-AI check for every explanation language, using the made-up agreements in tests/samples.
// For each language: one review explained in that language and one chat question asked in it.
// Checks the explanation and the answer are in the right language and every quote is verified.
//
// This calls the AI (about 2 requests per language) and uses the site key's free daily quota,
// which the live site shares. Run only what you need:
//   npm run test:languages              all languages
//   npm run test:languages -- hi ta zh-Hans   just these
// Results are written to tests/results/languages-<date>.json.
const fs = require('node:fs');
const path = require('node:path');
const { createAIService } = require('../ai-service');

const SAMPLES = path.join(__dirname, 'samples');
// Generous limits so the test is not stopped by the site's per-person limits (counted in memory only).
const ai = createAIService({ ...process.env, ANALYZE_LIMIT_PER_CLIENT: '999', CHAT_LIMIT_PER_CLIENT: '999', AI_LIMIT_TOTAL: '999' });

// code: [question in that language, how to recognise the language]
const LANGUAGES = {
  en: ['Can I cancel by email?', { latin: /\b(the|you|to|and|is)\b/i }],
  es: ['¿Puedo cancelar por teléfono?', { latin: /\b(el|la|de|que|para|usted)\b/i }],
  pt: ['Posso pedir reembolso se cancelar no meio do mês?', { latin: /\b(você|não|para|que|de)\b/i }],
  fr: ['Que se passe-t-il si je résilie avant 12 mois ?', { latin: /\b(vous|le|la|les|de|des|est)\b/i }],
  ht: ['Konbyen m ap peye si m anile anvan 12 mwa?', { latin: /\b(ou|pou|nan|ak|yo|li|se)\b/i }],
  ru: ['Какой штраф за досрочное расторжение?', { script: 'CYRILLIC' }],
  'zh-Hans': ['如果我想取消，需要怎么做？', { script: 'CJK' }],
  'zh-Hant': ['如果我提前解約要付多少錢？', { script: 'CJK', traditional: true }],
  hi: ['क्या मैं केवल न्यूनतम भुगतान कर सकता हूँ?', { script: 'DEVANAGARI' }],
  bn: ['আগে বাতিল করলে কত জরিমানা দিতে হবে?', { script: 'BENGALI' }],
  ta: ['தொலைபேசி மூலம் ரத்து செய்ய முடியுமா?', { script: 'TAMIL' }],
  te: ['రౌటర్ తిరిగి ఇవ్వకపోతే ఎంత చెల్లించాలి?', { script: 'TELUGU' }],
  mr: ['हप्ता उशिरा भरल्यास किती शुल्क लागेल?', { script: 'DEVANAGARI' }],
  gu: ['ડિપોઝિટ ક્યારે પરત મળશે?', { script: 'GUJARATI' }],
  kn: ['ತಡವಾಗಿ ಪಾವತಿಸಿದರೆ ಎಷ್ಟು ಶುಲ್ಕ?', { script: 'KANNADA' }],
  ml: ['ക്ലെയിം എപ്പോൾ അറിയിക്കണം?', { script: 'MALAYALAM' }],
  pa: ['ਕਿਸ਼ਤ ਦੇਰ ਨਾਲ ਭਰਨ ਤੇ ਕਿੰਨੀ ਫੀਸ ਹੈ?', { script: 'GURMUKHI' }],
  ur: ['زرِ ضمانت کب واپس ملے گی؟', { script: 'ARABIC' }]
};

const SCRIPT_RANGES = [[0x0400, 0x04FF, 'CYRILLIC'], [0x0980, 0x09FF, 'BENGALI'], [0x0900, 0x097F, 'DEVANAGARI'], [0x0B80, 0x0BFF, 'TAMIL'],
  [0x0C00, 0x0C7F, 'TELUGU'], [0x0A80, 0x0AFF, 'GUJARATI'], [0x0C80, 0x0CFF, 'KANNADA'], [0x0D00, 0x0D7F, 'MALAYALAM'], [0x0A00, 0x0A7F, 'GURMUKHI'],
  [0x0600, 0x06FF, 'ARABIC'], [0x0750, 0x077F, 'ARABIC'], [0xFB50, 0xFDFF, 'ARABIC'], [0x4E00, 0x9FFF, 'CJK'], [0x3400, 0x4DBF, 'CJK']];
// Common characters written differently in Simplified Chinese; none should appear in a Traditional answer.
const SIMPLIFIED_ONLY = /[费约违资务电话续这个为们说时会]/;

// The script most of the letters in a text are written in.
function mainScript(text) {
  const counts = {};
  for (const ch of String(text)) {
    if (!/\p{L}/u.test(ch)) continue;
    const c = ch.codePointAt(0);
    const range = SCRIPT_RANGES.find(([from, to]) => c >= from && c <= to);
    const name = range ? range[2] : /[A-Za-zÀ-ɏ]/.test(ch) ? 'LATIN' : 'OTHER';
    counts[name] = (counts[name] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '?';
}

function inLanguage(text, rule) {
  if (rule.latin) return mainScript(text) === 'LATIN' && rule.latin.test(text);
  return mainScript(text) === rule.script && !(rule.traditional && SIMPLIFIED_ONLY.test(text));
}

(async () => {
  const wanted = process.argv.slice(2);
  const codes = wanted.length ? wanted : Object.keys(LANGUAGES);
  const results = {};
  let failed = 0;
  for (const code of codes) {
    if (!LANGUAGES[code]) { console.log(`${code}: unknown language code`); failed++; continue; }
    const [question, rule] = LANGUAGES[code];
    const agreement = fs.readFileSync(path.join(SAMPLES, `${code}.txt`), 'utf8');
    const review = await ai.handle('analyze', { headers: {}, body: { agreement, language: code }, clientId: 'test', user: null });
    if (review.status !== 200) {
      results[code] = { ok: false, error: `review ${review.status} ${review.body.code || ''}: ${review.body.error}` };
      console.log(`${code}: ${results[code].error}`); failed++;
      if (/busy|limit/.test(review.body.code || '')) break; // out of quota: stop instead of burning more
      continue;
    }
    const d = review.body;
    const reviewText = [d.summary, ...d.clauses.map(c => `${c.title} ${c.plainEnglish}`)].join(' ');
    const chat = await ai.handle('chat', { headers: {}, body: { agreement, question, language: code }, clientId: 'test', user: null });
    const answer = chat.status === 200 ? chat.body.answer : '';
    const r = results[code] = {
      model: d.meta.model,
      findings: d.clauses.length,
      dropped: d.unverifiedClauses.length,
      reviewInLanguage: inLanguage(reviewText, rule),
      chatInLanguage: chat.status === 200 ? inLanguage(answer, rule) : false,
      chatError: chat.status === 200 ? undefined : `${chat.status} ${chat.body.code || ''}`,
      summary: d.summary,
      answer
    };
    r.ok = r.findings > 0 && r.dropped === 0 && r.reviewInLanguage && r.chatInLanguage;
    if (!r.ok) failed++;
    console.log(`${r.ok ? 'pass' : 'FAIL'}  ${code.padEnd(8)} findings ${r.findings}, dropped ${r.dropped}, review in language ${r.reviewInLanguage}, chat in language ${r.chatInLanguage}${r.chatError ? ` (${r.chatError})` : ''}  [${r.model}]`);
  }
  const file = path.join(__dirname, 'results', `languages-${new Date().toISOString().slice(0, 10)}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(results, null, 1));
  console.log(`\n${codes.length - failed} of ${codes.length} passed. Details: ${path.relative(process.cwd(), file)}`);
  process.exitCode = failed ? 1 : 0;
})();
