// Watches the laws the notes cite and reports anything that changed since a person last checked a note.
// It never edits a note: a person reads the change at the official source and updates the note.
//
// Sources (free, official):
//  - Open States (https://v3.openstates.org): state bills updated since the note was checked, matching the
//    note's watch query. Needs a free API key from https://open.pluralpolicy.com in OPENSTATES_API_KEY;
//    without one this part is skipped and the report says so.
//  - eCFR versioner API (https://www.ecfr.gov/developers/documentation/api/v1): no key. Lists amendments
//    to a CFR part since the note was checked.
//
// Run: node local-law/watch.js            prints a Markdown report
//      node local-law/watch.js --out f.md also writes it to f.md; the exit code is 0 either way
// GitHub Actions runs it monthly (.github/workflows/law-watch.yml) and opens an issue when something changed.
const fs = require('node:fs');
const REGION_FILES = require('./regions');

const KEY = process.env.OPENSTATES_API_KEY || '';

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'ClearTerms law watch', Accept: 'application/json', ...headers } });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res.json();
}

async function openStatesChanges({ jurisdiction, query }, since) {
  const url = `https://v3.openstates.org/bills?jurisdiction=${encodeURIComponent(jurisdiction)}&q=${encodeURIComponent(query)}&updated_since=${since}&sort=updated_desc&per_page=20`;
  const data = await getJson(url, { 'X-API-KEY': KEY });
  return (data.results || []).map(b => ({
    what: `${b.identifier} (${b.session}): ${b.title}`,
    latest: b.latest_action_description ? `${b.latest_action_date}: ${b.latest_action_description}` : '',
    link: b.openstates_url
  }));
}

async function ecfrChanges({ title, part }, since) {
  const data = await getJson(`https://www.ecfr.gov/api/versioner/v1/versions/title-${title}.json?part=${encodeURIComponent(part)}`);
  const changed = (data.content_versions || []).filter(v => v.date > since);
  const dates = [...new Set(changed.map(v => v.date))].sort();
  return dates.map(d => ({
    what: `${title} CFR Part ${part} changed on ${d}: ${changed.filter(v => v.date === d).map(v => `${v.identifier}${v.removed ? ' removed' : ''}`).join(', ')}`,
    latest: '',
    link: `https://www.ecfr.gov/current/title-${title}/part-${part}`
  }));
}

async function main() {
  const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : null;
  const lines = [], notes = [];
  let found = 0;
  for (const region of REGION_FILES) {
    for (const rule of region.rules || []) {
      if (!rule.watch) continue;
      const checks = [];
      if (rule.watch.openstates) {
        if (KEY) checks.push(['Open States', () => openStatesChanges(rule.watch.openstates, rule.checked)]);
        else notes.push(`Skipped Open States for \`${rule.id}\`: no OPENSTATES_API_KEY.`);
      }
      if (rule.watch.ecfr) checks.push(['eCFR', () => ecfrChanges(rule.watch.ecfr, rule.checked)]);
      for (const [name, run] of checks) {
        try {
          const changes = await run();
          if (!changes.length) continue;
          found += changes.length;
          lines.push(`### ${region.name}: \`${rule.id}\` (${name}, since ${rule.checked})`, '', `Cites: ${rule.law} (${rule.source})`, '');
          for (const c of changes) lines.push(`- [${c.what}](${c.link})${c.latest ? `  \n  Latest: ${c.latest}` : ''}`);
          lines.push('');
        } catch (err) {
          notes.push(`Could not check ${name} for \`${rule.id}\`: ${err.message}.`);
        }
      }
    }
  }
  const report = [
    '# Local law watch',
    '',
    found
      ? `${found} change${found === 1 ? '' : 's'} since the notes were last checked. Read each one at the official source, update the note if needed, and set its "checked" date.`
      : 'No changes found since the notes were last checked.',
    '',
    ...lines,
    ...(notes.length ? ['## Notes', '', ...notes.map(n => `- ${n}`), ''] : [])
  ].join('\n');
  console.log(report);
  if (out) fs.writeFileSync(out, found ? report : '');
}

main().catch(err => { console.error(err); process.exitCode = 1; });
