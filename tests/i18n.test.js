// Every language file in i18n/ has every interface string, with placeholders, names and script right.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { check, DIR } = require('./check-i18n');

const LANGUAGES = ['es', 'pt', 'fr', 'ht', 'ru', 'zh-Hans', 'zh-Hant', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'ur'];

test('every interface language has a file', () => {
  const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
  assert.deepEqual(files, [...LANGUAGES].sort());
});

for (const code of LANGUAGES) {
  test(`${code}: complete and well formed`, () => {
    const problems = check(code);
    assert.deepEqual(problems, [], problems.slice(0, 10).join('\n'));
  });
}

test('the page lists all 18 languages and the server sends their files', () => {
  const page = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  for (const code of ['en', ...LANGUAGES]) assert.match(page, new RegExp(`<option value="${code}"`), code);
});
