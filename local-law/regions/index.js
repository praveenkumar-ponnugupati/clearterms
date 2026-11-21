// Every place with local law notes. Add one line per new file (tests/local-law.test.js checks none are missed).
// Listed explicitly so the Vercel function bundles them.
module.exports = [
  require('./US.json'),
  require('./US-CA.json'),
  require('./US-NY.json'),
  require('./US-NY-NYC.json'),
  require('./IN.json')
];
