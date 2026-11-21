// Local law notes: short, sourced facts about consumer law where the reader lives, attached to a review.
//
// How it scales: every place (country, state, city) is one JSON file in ./regions, named by its code
// (ISO 3166: "US", "US-CA", "US-TX"; cities add a part: "US-NY-NYC"). ClearTerms covers the United States: federal notes in US.json, then one file per state or city. A place lists its parent, so a
// reader in New York City gets the city's notes, then New York State's, then the US's.
// Notes are written and checked by people, never by the AI, and each one names its law and source.
// The AI review only decides which topics the agreement has (renewal, cancel, costs, ...);
// this module then picks the notes for those topics. See ./README.md to add a place.
const REGION_FILES = require('./regions');
const { isOfficialSource, isOfficialHelp, allowedSources } = require('./sources');

const TOPICS = ['must_do', 'costs', 'renewal', 'cancel', 'deadlines', 'data', 'rights'];
const STATUSES = ['in_force', 'pending', 'vacated']; // only "in_force" notes are shown
const CODE = /^[A-Z]{2}(-[A-Z0-9]{1,3}){0,2}$/;
const DASHES = /[—–―]|--/; // the page never shows dashes used as punctuation

function check(condition, where, message) {
  if (!condition) throw new Error(`local-law/regions/${where}: ${message}`);
}

// Checks one place's file and turns its text patterns into regular expressions.
function compileRegion(region) {
  const where = `${region && region.code}.json`;
  check(region && CODE.test(region.code), where, 'code must look like "US", "US-CA" or "US-NY-NYC"');
  check(typeof region.name === 'string' && region.name, where, 'name is required');
  check(region.parent === undefined || CODE.test(region.parent), where, 'parent must be a region code');
  check(region.cities === undefined || (Array.isArray(region.cities) && region.cities.every(c => typeof c === 'string' && c.trim())), where, 'cities must be a list of city or area names');
  const help = region.help || [];
  for (const h of help) check(h && h.name && isOfficialHelp(h.url), where, 'each help link needs a name and an https link to an official .gov site');
  const ids = new Set();
  const rules = (region.rules || []).map(rule => {
    const at = `${where} rule ${rule && rule.id}`;
    check(rule && /^[a-z0-9-]+$/.test(rule.id) && !ids.has(rule.id), at, 'id must be unique, lowercase letters, numbers and hyphens');
    ids.add(rule.id);
    check(Array.isArray(rule.topics) && rule.topics.length && rule.topics.every(t => TOPICS.includes(t)), at, `topics must be from ${TOPICS.join(', ')}`);
    const requires = rule.requiresTopics || rule.topics;
    check(requires.every(t => TOPICS.includes(t)), at, 'requiresTopics must be review topics');
    check(STATUSES.includes(rule.status), at, `status must be one of ${STATUSES.join(', ')}`);
    check(rule.note && typeof rule.note.en === 'string' && rule.note.en, at, 'note.en is required');
    for (const [lang, text] of Object.entries(rule.note)) check(!DASHES.test(text), at, `note.${lang} must not use dashes as punctuation`);
    check(typeof rule.law === 'string' && rule.law, at, 'law (the name of the law or rule) is required');
    check(isOfficialSource(region.code, rule.source || ''), at, `source must be an https link to an official or first party site for this place: ${allowedSources(region.code).join(', ')} (see local-law/sources.js)`);
    const w = rule.watch;
    check(w === undefined || (w && typeof w === 'object' && (!w.openstates || (/^[a-z]{2}$/.test(w.openstates.jurisdiction) && typeof w.openstates.query === 'string' && w.openstates.query)) && (!w.ecfr || (Number.isInteger(w.ecfr.title) && /^[\w.]+$/.test(String(w.ecfr.part))))), at, 'watch must be { openstates: { jurisdiction: "ca", query: "..." } } and/or { ecfr: { title: 16, part: "425" } }');
    check(/^\d{4}-\d{2}-\d{2}$/.test(rule.checked || ''), at, 'checked must be the date a person last checked it (YYYY-MM-DD)');
    check(rule.since === undefined || /^\d{4}-\d{2}-\d{2}$/.test(rule.since), at, 'since must be YYYY-MM-DD');
    let textAny = null;
    if (rule.textAny) {
      check(Array.isArray(rule.textAny) && rule.textAny.length, at, 'textAny must be a list of patterns');
      try { textAny = rule.textAny.map(p => new RegExp(p, 'iu')); }
      catch (e) { check(false, at, `textAny has a bad pattern: ${e.message}`); }
    }
    return { ...rule, requires, textAny };
  });
  return { code: region.code, name: region.name, parent: region.parent || null, cities: region.cities || [], help, rules };
}

function createLocalLaw(files = REGION_FILES) {
  const regions = new Map();
  for (const file of files) {
    const region = compileRegion(file);
    check(!regions.has(region.code), `${region.code}.json`, 'the same code is used twice');
    regions.set(region.code, region);
  }
  for (const r of regions.values()) check(!r.parent || regions.has(r.parent), `${r.code}.json`, `parent ${r.parent} has no file`);

  // "us-ca" -> "US-CA". A place with no file of its own falls back to the nearest one above it
  // ("US-TX" -> "US"). Places with nothing at all return null.
  function resolve(code) {
    let c = String(code || '').trim().toUpperCase().replace(/_/g, '-');
    while (c) {
      if (regions.has(c)) return c;
      c = c.includes('-') ? c.slice(0, c.lastIndexOf('-')) : '';
    }
    return null;
  }

  // The place and every place above it, most specific first.
  function chain(code) {
    const out = [];
    for (let c = resolve(code); c && !out.includes(c); c = regions.get(c).parent) out.push(c);
    return out;
  }

  function list() {
    return [...regions.values()].map(r => ({ code: r.code, name: r.name, parent: r.parent })).sort((a, b) => a.code.localeCompare(b.code));
  }

  // clauses: the review's verified findings ({ category }). agreement: the full text, for textAny.
  // Returns null when the place is unknown, otherwise the notes that apply and where to get help.
  // A more specific place can replace a note from a place above it ("replaces": "<rule id>").
  function notesFor({ region, clauses = [], agreement = '', language = 'en' }) {
    const codes = chain(region);
    if (!codes.length) return null;
    const found = new Set(clauses.map(c => c && c.category));
    const replaced = new Set();
    const notes = [];
    for (const code of codes) {
      const place = regions.get(code);
      for (const rule of place.rules) {
        if (rule.replaces) replaced.add(rule.replaces);
        if (rule.status !== 'in_force' || replaced.has(rule.id)) continue;
        if (!rule.requires.some(t => found.has(t))) continue;
        if (rule.textAny && !rule.textAny.some(rx => rx.test(agreement))) continue;
        const noteLanguage = rule.note[language] ? language : 'en';
        notes.push({
          id: rule.id, region: code, regionName: place.name,
          note: rule.note[noteLanguage], noteLanguage,
          law: rule.law, source: rule.source, since: rule.since || null, checked: rule.checked,
          clauseIndexes: clauses.map((c, i) => (c && rule.topics.includes(c.category) ? i : -1)).filter(i => i >= 0)
        });
      }
    }
    const place = regions.get(codes[0]);
    return {
      region: { code: place.code, name: place.name },
      notes,
      help: codes.flatMap(code => regions.get(code).help.map(h => ({ ...h, region: code })))
    };
  }

  // A starting suggestion from the visitor's network location (Vercel sends the country and
  // state/province as headers). Only a suggestion: the reader picks their place on the page.
  function suggest(headers = {}) {
    const country = String(headers['x-vercel-ip-country'] || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(country)) return null;
    const sub = String(headers['x-vercel-ip-country-region'] || '').toUpperCase();
    return resolve(/^[A-Z0-9]{1,3}$/.test(sub) ? `${country}-${sub}` : country);
  }

  // From the device's location, as names the page got from a reverse lookup of the reader's rounded
  // position: { country: "US", subdivision: "US-NY", subdivisionName: "New York", city: "New York City",
  // locality: "Brooklyn" }. Coordinates never reach this server. Returns the most specific place with
  // notes, or code null when the country has none yet.
  function locate(info = {}) {
    const clean = v => String(v || '').trim();
    const country = clean(info.country).toUpperCase();
    if (!/^[A-Z]{2}$/.test(country) || !regions.has(country)) return { code: null, country: country || null };
    const within = [...regions.values()].filter(r => chain(r.code).includes(country));
    const lower = v => clean(v).toLocaleLowerCase('en');
    const names = [info.city, info.locality].map(lower).filter(Boolean);
    const sub = clean(info.subdivision).toUpperCase();
    // A city match wins, as long as it does not contradict the state the lookup reported.
    const byCity = within.filter(r => r.cities.some(c => names.includes(lower(c))) && (!sub || chain(r.code).includes(sub)))
      .sort((a, b) => chain(b.code).length - chain(a.code).length)[0];
    if (byCity) return { code: byCity.code, country };
    if (regions.has(sub) && within.some(r => r.code === sub)) return { code: sub, country };
    const byName = info.subdivisionName && within.find(r => r.parent === country && lower(r.name) === lower(info.subdivisionName));
    return { code: byName ? byName.code : resolve(sub) || country, country };
  }

  return { list, resolve, chain, notesFor, suggest, locate };
}

module.exports = { createLocalLaw, compileRegion, TOPICS, STATUSES };
