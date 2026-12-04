// ClearTerms extension: deciding, from text alone, what looks like terms and conditions.
// Pure functions (no page access), shared by content.js and the tests (tests/extension.test.js).
(function (root) {
  // Titles and link words that name an agreement or its disclosures.
  const TERMS_NAME = /terms\s*(?:and|&)\s*conditions|terms\s+of\s+(?:service|use|sale)|(?:card\s?member|cardholder|credit\s+card|account|user|customer|subscription|membership|service|loan|lease|rental)\s+agreement|rates?\s*(?:and|&)\s*fees|pricing\s*(?:and|&)\s*terms|important\s+(?:disclosures|information)|(?:fee|truth\s+in\s+lending)\s+disclosures?|arbitration\s+(?:agreement|provision)|e-?sign(?:ature)?\s+(?:consent|disclosure)|electronic\s+communications?\s+(?:consent|disclosure)|privacy\s+(?:policy|notice)/i;
  // Words that appear far more in agreements than in ordinary pages.
  const LEGAL_WORDS = /\b(?:shall|hereby|agree(?:ment|s|d)?|liabilit(?:y|ies)|arbitrat\w*|terminat\w*|indemnif\w*|warrant(?:y|ies)|governing\s+law|jurisdiction|annual\s+percentage\s+rate|apr|interest|fees?|penalt(?:y|ies)|renew\w*|cancel\w*|refund\w*|dispute\w*|waive\w*|consent\w*|obligation\w*|breach)\b/gi;
  // "I agree to the Terms", "By clicking Submit, you accept...", "I have read and understand..."
  const AGREE = /\bI\s+(?:have\s+read|agree|accept|acknowledge|consent|understand)|\bby\s+(?:clicking|checking|selecting|submitting|tapping|continuing|signing|creating)[^.]{0,100}\b(?:agree|accept|consent|acknowledge)/i;

  // How agreement-like a block of text is: legal words per 1,000 characters, and enough of them in total.
  function legalScore(text) {
    const s = String(text || '');
    const hits = (s.match(LEGAL_WORDS) || []).length;
    return { hits, density: s.length ? (hits * 1000) / s.length : 0 };
  }
  // A block worth reviewing: long enough, and reads like an agreement.
  function isTermsText(text, minChars = 600) {
    const s = String(text || '').trim();
    if (s.length < minChars) return false;
    const { hits, density } = legalScore(s);
    return hits >= 6 && density >= 2.5;
  }
  // A link to terms: 2 = the agreement itself (terms, cardmember agreement, rates and fees, disclosures),
  // 1 = a related policy (privacy), 0 = not terms.
  function linkWeight(text, href) {
    const label = String(text || '').replace(/\s+/g, ' ').trim();
    const url = String(href || '');
    if (!label && !url) return 0;
    if (/^(?:mailto|tel|javascript):/i.test(url)) return 0;
    const named = TERMS_NAME.test(label) || /terms|agreement|disclosure|rates-and-fees|pricing-and-terms|cardmember|conditions/i.test(url.replace(/^https?:\/\/[^/]+/i, ''));
    if (!named) return 0;
    return /privacy/i.test(label) && !/terms|agreement/i.test(label) ? 1 : 2;
  }
  const isAgreeText = text => AGREE.test(String(text || ''));
  const namesTerms = text => TERMS_NAME.test(String(text || ''));

  const api = { legalScore, isTermsText, linkWeight, isAgreeText, namesTerms };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ClearTermsDetect = api;
})(typeof self !== 'undefined' ? self : this);
