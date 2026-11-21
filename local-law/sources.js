// The only sites a local law note may cite: the law's own official, first-party publisher, or a renowned
// free legal library. Law firm blogs, news and summaries are not allowed. Checked when the notes load
// (and by npm test), so a note with any other source cannot ship.
//
// A note may cite an "anywhere" site, or a site listed for its own place or a place above it
// (a New York City note may cite NYC, New York State or federal sources).
// When adding a state, add its legislature's official site here first.
const SOURCES = {
  anywhere: [
    'law.cornell.edu', // Legal Information Institute, Cornell Law School: U.S. Code, CFR and state law text
    'openstates.org' // Open States (Plural Policy): state bills, for notes on pending bills
  ],
  US: [
    'govinfo.gov', // U.S. Government Publishing Office: U.S. Code, Federal Register, public laws
    'ecfr.gov' // electronic Code of Federal Regulations (GPO and Office of the Federal Register)
  ],
  'US-CA': ['leginfo.legislature.ca.gov'], // California Legislative Information
  'US-NY': ['nysenate.gov', 'legislation.nysenate.gov'], // New York State Senate: consolidated laws
  'US-NY-NYC': ['rules.cityofnewyork.us'] // NYC Rules, the city's official rules site
};

// Help links (where to complain) must be official government sites.
const HELP_HOST = /(?:^|\.)[a-z0-9-]+\.gov$/;

const hostOf = url => { try { return new URL(url).hostname.toLowerCase(); } catch { return ''; } };
const matches = (host, domain) => host === domain || host.endsWith(`.${domain}`);

// The places at and above a code: "US-NY-NYC" -> ["US-NY-NYC", "US-NY", "US"].
function placesAbove(code) {
  const parts = String(code).split('-');
  return parts.map((_, i) => parts.slice(0, i + 1).join('-')).reverse();
}

function allowedSources(code) {
  return [...SOURCES.anywhere, ...placesAbove(code).flatMap(c => SOURCES[c] || [])];
}

function isOfficialSource(code, url) {
  const host = hostOf(url);
  return /^https:\/\//.test(url) && Boolean(host) && allowedSources(code).some(d => matches(host, d));
}

const isOfficialHelp = url => /^https:\/\//.test(url) && HELP_HOST.test(hostOf(url));

module.exports = { SOURCES, allowedSources, isOfficialSource, isOfficialHelp, hostOf };
