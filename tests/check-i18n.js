// Checks a language file in i18n/ against the master list (i18n/es.json has every interface string as its keys).
// Used by tests/i18n.test.js, and by hand while translating:  node tests/check-i18n.js hi
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'i18n');
// The script most words in each language are written in. Latin languages are not checked this way.
const SCRIPTS = {
  ru: /\p{Script=Cyrillic}/u, 'zh-Hans': /\p{Script=Han}/u, 'zh-Hant': /\p{Script=Han}/u, hi: /\p{Script=Devanagari}/u,
  mr: /\p{Script=Devanagari}/u, bn: /\p{Script=Bengali}/u, ta: /\p{Script=Tamil}/u, te: /\p{Script=Telugu}/u,
  gu: /\p{Script=Gujarati}/u, kn: /\p{Script=Kannada}/u, ml: /\p{Script=Malayalam}/u, pa: /\p{Script=Gurmukhi}/u, ur: /\p{Script=Arabic}/u
};
// Common characters written differently in Simplified Chinese; a Traditional file should not use them.
const SIMPLIFIED_ONLY = /[费约违资务电话续这个为们说时会删检]/u;
// Names and marks that stay exactly as they are in every language.
const KEEP = ['ClearTerms', 'Google', 'Gemini', 'OpenAI', 'OpenRouter', 'https://', '↗'];
const DASHES = /[—–―]|--/;

function check(code) {
  const master = JSON.parse(fs.readFileSync(path.join(DIR, 'es.json'), 'utf8'));
  const file = path.join(DIR, `${code}.json`);
  const problems = [];
  let data;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { return [`${code}.json: cannot read it as JSON (${e.message})`]; }
  const keys = Object.keys(master);
  const missing = keys.filter(k => !(k in data));
  const extra = Object.keys(data).filter(k => !(k in master));
  if (missing.length) problems.push(`${missing.length} missing, e.g. ${JSON.stringify(missing.slice(0, 3))}`);
  if (extra.length) problems.push(`${extra.length} not in the master list, e.g. ${JSON.stringify(extra.slice(0, 3))}`);
  let inScript = 0, withLetters = 0;
  for (const k of keys) {
    const v = data[k];
    if (!(k in data)) continue;
    if (typeof v !== 'string' || !v.trim()) { problems.push(`empty: ${JSON.stringify(k)}`); continue; }
    // Every {placeholder} must stay, except an English plural ending like "point{1}" (= "s"), which a
    // language without that ending may leave out.
    const have = new Set(v.match(/\{\w+\}/g) || []), all = new Set(k.match(/\{\w+\}/g) || []);
    const required = [...all].filter(p => !new RegExp(`\\p{L}${p.replace(/[{}]/g, '\\$&')}`, 'u').test(k));
    if ([...have].some(p => !all.has(p)) || required.some(p => !have.has(p))) problems.push(`placeholders differ: ${JSON.stringify(k)} -> ${JSON.stringify(v)}`);
    if (DASHES.test(v) && !DASHES.test(k)) problems.push(`dash used as punctuation: ${JSON.stringify(v)}`);
    for (const w of KEEP) if (k.includes(w) && !v.includes(w)) problems.push(`keep "${w}" as is: ${JSON.stringify(v)}`);
    if (SCRIPTS[code] && /\p{L}{3}/u.test(k.replace(/\{\w+\}/g, '').replace(/ClearTerms|Google|Gemini|OpenAI|OpenRouter|PDF|Word|API|RTF|HTML|DOCX|URL|AI/g, ''))) {
      withLetters++;
      if (SCRIPTS[code].test(v)) inScript++;
    }
    if (code === 'zh-Hant' && SIMPLIFIED_ONLY.test(v)) problems.push(`Simplified character in Traditional Chinese: ${JSON.stringify(v)}`);
  }
  if (SCRIPTS[code] && withLetters && inScript / withLetters < 0.97) {
    problems.push(`only ${inScript} of ${withLetters} strings are written in the ${code} script; translate the rest`);
  }
  return problems;
}

module.exports = { check, DIR };

if (require.main === module) {
  const code = process.argv[2];
  if (!code) { console.log('Usage: node tests/check-i18n.js <language code>'); process.exit(2); }
  const problems = check(code);
  console.log(problems.length ? `${code}: ${problems.length} problem(s)\n- ${problems.slice(0, 60).join('\n- ')}` : `${code}: all good`);
  process.exitCode = problems.length ? 1 : 0;
}
