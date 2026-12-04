// The ClearTerms Chrome extension (extension/): what counts as terms, and that the extension asks for as little
// as possible and hands terms only to the ClearTerms site, which accepts them only from its own page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../extension/detect-core');

const dir = path.join(__dirname, '..', 'extension');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const TERMS = `Cardmember Agreement. By using your account you agree to these terms. Interest: the Annual Percentage Rate (APR) for purchases is 24.99%.
Fees: a late payment fee of up to $40 applies. We may terminate or cancel your account at any time. Any dispute shall be resolved by binding arbitration, and you waive the right to a jury trial.
This agreement is governed by the laws of Virginia. You agree to indemnify us for losses caused by your breach. We may change these terms and fees with notice. You may cancel and we will refund annual fees as stated.
Payments: your minimum payment is due on the due date each month, and interest is charged on balances you carry.`;

test('agreement text is recognised; ordinary page text is not', () => {
  assert.ok(D.isTermsText(TERMS));
  assert.ok(!D.isTermsText('Welcome to our store! Shop the new collection of shoes, bags and jackets. Free shipping on orders over $50. '.repeat(12)));
  assert.ok(!D.isTermsText('You agree to the terms.'), 'too short to review');
});

test('links to the agreement are found; other links are not', () => {
  assert.equal(D.linkWeight('Terms and Conditions', 'https://bank.example/legal'), 2);
  assert.equal(D.linkWeight('Rates & Fees', 'https://bank.example/x'), 2);
  assert.equal(D.linkWeight('View Cardmember Agreement (PDF)', 'https://bank.example/cma.pdf'), 2);
  assert.equal(D.linkWeight('Important disclosures', 'https://bank.example/a'), 2);
  assert.equal(D.linkWeight('Privacy Policy', 'https://bank.example/privacy'), 1);
  assert.equal(D.linkWeight('Learn more', 'https://bank.example/pricing-and-terms'), 2, 'named in the address');
  assert.equal(D.linkWeight('Contact us', 'https://bank.example/contact'), 0);
  assert.equal(D.linkWeight('Terms', 'mailto:legal@bank.example'), 0);
});

test('"I agree" wording is recognised', () => {
  assert.ok(D.isAgreeText('I have read and agree to the Terms and Conditions'));
  assert.ok(D.isAgreeText('By clicking Submit, you agree to the Cardmember Agreement.'));
  assert.ok(!D.isAgreeText('Click submit to continue.'));
});

test('the extension asks for as little as possible and loads no code from elsewhere', () => {
  const m = JSON.parse(read('manifest.json'));
  assert.equal(m.manifest_version, 3);
  assert.deepEqual(m.permissions, ['storage'], 'no tabs, history, cookies or webRequest');
  assert.equal(m.host_permissions, undefined);
  for (const f of ['content.js', 'background.js', 'handoff.js', 'popup.js', 'detect-core.js', 'popup.html']) {
    assert.doesNotMatch(read(f), /\beval\(|new Function\(|<script[^>]+src=["']https?:|importScripts\(/, f);
  }
  for (const s of [16, 32, 48, 128]) assert.ok(fs.existsSync(path.join(dir, `icons/icon${s}.png`)));
});

test('terms go only to the ClearTerms site, and its page accepts them only from itself', () => {
  const m = JSON.parse(read('manifest.json'));
  const site = /const SITE = '([^']+)'/.exec(read('background.js'))[1];
  assert.equal(site, 'https://clearterms-brown.vercel.app');
  const handoff = m.content_scripts.find(c => c.js.includes('handoff.js'));
  assert.deepEqual(handoff.matches, [`${site}/*`]);
  assert.ok(m.content_scripts.find(c => c.js.includes('content.js')).exclude_matches.includes(`${site}/*`));
  assert.match(read('handoff.js'), /e\.source !== window \|\| e\.origin !== location\.origin/);
  const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(page, /if\(e\.source!==window\|\|e\.origin!==location\.origin\)return;const d=e\.data;if\(!d\|\|d\.source!=='clearterms-extension'\)return;/);
  assert.match(page, /extReceived=true/, 'terms are received once');
});
