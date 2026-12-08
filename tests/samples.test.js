// Sample agreements in the "try a sample" picker: each listed sample has a file, the files are published with
// the site, and each one reads like an agreement (so the review has something to find).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = [...page.matchAll(/\{id:'([a-z-]+)',icon:'i-[a-z]+',name:'/g)].map(m => m[1]);

test('every sample in the picker has a file, and the files are published', () => {
  assert.deepEqual(ids, ['credit-card', 'renters-insurance', 'streaming-subscription', 'home-loan-emi', 'pet-insurance', 'mortgage']);
  for (const id of ids.filter(id => id !== 'credit-card')) {
    const text = fs.readFileSync(path.join(root, 'samples', `${id}.txt`), 'utf8');
    assert.ok(text.length > 2000 && text.length < 60000, `${id}: long enough to review, within the Free page limit`);
    assert.match(text, /fictional/i, `${id}: says the company is made up`);
  }
  const build = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).buildCommand;
  assert.match(build, /cp -r i18n samples public\//);
});
