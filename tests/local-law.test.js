// Local law notes: the region files are valid and fresh, and the right notes reach a review. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createLocalLaw, compileRegion } = require('../local-law');
const listed = require('../local-law/regions');

const law = createLocalLaw();
const renews = [{ category: 'renewal' }, { category: 'costs' }, { category: 'cancel' }];

test('every region file is listed and valid', () => {
  const dir = path.join(__dirname, '..', 'local-law', 'regions');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
  assert.deepEqual(listed.map(r => r.code).sort(), files, 'add each new file to local-law/regions/index.js');
  for (const file of files) assert.equal(require(path.join(dir, `${file}.json`)).code, file, `${file}.json: code must match the file name`);
});

test('notes have been checked by a person within the last year', () => {
  const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  for (const region of listed) for (const rule of region.rules) {
    assert.ok(rule.checked >= yearAgo, `${region.code} ${rule.id}: checked ${rule.checked}; check it against the source again and update the date`);
  }
});

test('bad region files are refused with a clear message', () => {
  const ok = { code: 'XX', name: 'Test', rules: [{ id: 'x', topics: ['renewal'], status: 'in_force', note: { en: 'Fine.' }, law: 'L', source: 'https://www.law.cornell.edu/uscode/text/15/8403', checked: '2026-01-01' }] };
  assert.doesNotThrow(() => compileRegion(ok));
  const broken = (change, message, why) => assert.throws(() => compileRegion({ ...ok, rules: [{ ...ok.rules[0], ...change }] }), message, why);
  broken({ source: 'http://www.law.cornell.edu/uscode/text/15/8403' }, /source must be an https link to an official/);
  broken({ source: 'https://btlaw.com/en/insights/alerts/2025/california' }, /official or first party/, 'law firm summaries are refused');
  broken({ source: 'https://www.law.cornell.edu.example.com/x' }, /official or first party/, 'look-alike sites are refused');
  broken({ watch: { bills: { state: 'ca' } } }, /watch must be/);
  assert.throws(() => compileRegion({ ...ok, help: [{ name: 'Blog', url: 'https://example.com/complain' }] }), /official \.gov site/);
  broken({ topics: ['refunds'] }, /topics must be from/);
  broken({ status: 'maybe' }, /status must be one of/);
  broken({ note: { en: 'You pay — always.' } }, /dashes/);
  broken({ checked: 'last week' }, /checked must be/);
  broken({ textAny: ['(unclosed'] }, /bad pattern/);
  assert.throws(() => createLocalLaw([{ ...ok, parent: 'ZZ' }]), /parent ZZ has no file/);
});

test('places resolve to the nearest one with notes', () => {
  assert.equal(law.resolve('us-ca'), 'US-CA');
  assert.equal(law.resolve('US-TX'), 'US');
  assert.equal(law.resolve('FR'), null);
  assert.deepEqual(law.chain('US-NY-NYC'), ['US-NY-NYC', 'US-NY', 'US']);
  assert.equal(law.notesFor({ region: 'FR', clauses: renews }), null);
});

test('a California reader of a renewing contract gets California, then federal notes', () => {
  const r = law.notesFor({ region: 'US-CA', clauses: renews });
  assert.deepEqual(r.region, { code: 'US-CA', name: 'California' });
  assert.deepEqual(r.notes.map(n => n.id), ['ca-automatic-renewal-law', 'us-rosca-online-subscriptions']);
  assert.deepEqual(r.notes[0].clauseIndexes, [0, 2], 'next to the renewal and cancel findings');
  assert.deepEqual(r.help.map(h => h.region), ['US-CA', 'US', 'US']);
});

test('struck down rules are never shown', () => {
  const r = law.notesFor({ region: 'US', clauses: renews });
  assert.ok(!r.notes.some(n => n.id === 'us-ftc-click-to-cancel'));
});

test('no notes when the agreement does not renew', () => {
  assert.deepEqual(law.notesFor({ region: 'US-CA', clauses: [{ category: 'data' }] }).notes, []);
});

test('New York City readers get city, state and federal notes', () => {
  const ids = law.notesFor({ region: 'US-NY-NYC', clauses: renews }).notes.map(n => n.id);
  assert.deepEqual(ids, ['nyc-click-to-cancel', 'ny-gbl-527a', 'us-rosca-online-subscriptions']);
});

test('only the United States and its states are covered', () => {
  assert.deepEqual([...new Set(law.list().map(r => r.code.slice(0, 2)))], ['US']);
  assert.equal(law.notesFor({ region: 'IN', clauses: renews }), null);
});

test('notes come in the reader\'s language when written, otherwise English and say so', () => {
  const es = law.notesFor({ region: 'US-CA', clauses: renews, language: 'es' }).notes[0];
  assert.equal(es.noteLanguage, 'es');
  assert.match(es.note, /^Si vive en California/);
  const hi = law.notesFor({ region: 'US-CA', clauses: renews, language: 'hi' }).notes[0];
  assert.equal(hi.noteLanguage, 'en');
});

test('a more specific place can replace a note from above', () => {
  const rule = (id, extra = {}) => ({ id, topics: ['renewal'], status: 'in_force', note: { en: id }, law: 'L', source: 'https://www.law.cornell.edu/uscode/text/15/8403', checked: '2026-11-01', ...extra });
  const custom = createLocalLaw([
    { code: 'AA', name: 'Country', rules: [rule('country-note')] },
    { code: 'AA-BB', name: 'State', parent: 'AA', rules: [rule('state-note', { replaces: 'country-note' })] }
  ]);
  assert.deepEqual(custom.notesFor({ region: 'AA-BB', clauses: renews }).notes.map(n => n.id), ['state-note']);
  assert.deepEqual(custom.notesFor({ region: 'AA', clauses: renews }).notes.map(n => n.id), ['country-note']);
});

test('the suggested place comes from Vercel location headers', () => {
  assert.equal(law.suggest({ 'x-vercel-ip-country': 'US', 'x-vercel-ip-country-region': 'CA' }), 'US-CA');
  assert.equal(law.suggest({ 'x-vercel-ip-country': 'US', 'x-vercel-ip-country-region': 'TX' }), 'US');
  assert.equal(law.suggest({ 'x-vercel-ip-country': 'IN', 'x-vercel-ip-country-region': 'MH' }), null, 'outside the US: no notes');
  assert.equal(law.suggest({}), null);
});

test('device location names map to the most specific place with notes', () => {
  const at = info => law.locate(info).code;
  assert.equal(at({ country: 'US', subdivision: 'US-NY', city: 'New York City', locality: 'Brooklyn' }), 'US-NY-NYC');
  assert.equal(at({ country: 'US', subdivision: '', city: 'New York City', locality: 'Manhattan' }), 'US-NY-NYC', 'the lookup gave no state for Manhattan');
  assert.equal(at({ country: 'US', subdivision: 'US-NY', city: 'Buffalo' }), 'US-NY');
  assert.equal(at({ country: 'US', subdivision: 'US-CA', city: 'Los Angeles' }), 'US-CA');
  assert.equal(at({ country: 'US', subdivision: '', subdivisionName: 'California', city: 'Fresno' }), 'US-CA');
  assert.equal(at({ country: 'US', subdivision: 'US-CT', city: 'Mansfield City' }), 'US');
  assert.equal(at({ country: 'IN', subdivision: 'IN-MH', city: 'Mumbai' }), null, 'outside the US: no notes');
  assert.equal(at({ country: 'FR', subdivision: 'FR-IDF', city: 'Paris' }), null);
  assert.equal(at({ country: 'US', subdivision: 'US-CA', city: 'New York' }), 'US-CA', 'a city name never overrides a different state');
  assert.equal(at({}), null);
});

test('every note cites an official or first party source, and states cite their own legislature', () => {
  const { isOfficialSource, hostOf } = require('../local-law/sources');
  for (const region of listed) for (const rule of region.rules) {
    assert.ok(isOfficialSource(region.code, rule.source), `${region.code} ${rule.id}: ${rule.source}`);
  }
  // A state's own legislature site may not be used by another state.
  assert.equal(isOfficialSource('US-NY', 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17602'), false);
  assert.equal(isOfficialSource('US-NY-NYC', 'https://www.nysenate.gov/legislation/laws/GBS/527-A'), true, 'a city may cite its state');
  assert.equal(hostOf('not a url'), '');
  assert.equal(isOfficialSource('US-CA', 'https://openstates.org/ca/bills/'), false, 'third party trackers such as Open States are not sources');
});
