// ClearTerms extension, on the ClearTerms site only: gives the waiting terms to the page once it is ready.
// The page says "ready" after its AI settings and sign-in have loaded; then it receives the terms once.
(() => {
  chrome.storage.local.get('handoff', ({ handoff }) => {
    if (!handoff) return;
    chrome.storage.local.remove('handoff');
    if (Date.now() - handoff.at > 120000) return;
    let sent = false;
    window.addEventListener('message', e => {
      if (sent || e.source !== window || e.origin !== location.origin) return;
      const d = e.data;
      if (!d || d.source !== 'clearterms-page' || d.type !== 'ready') return;
      sent = true;
      window.postMessage({ source: 'clearterms-extension', type: 'review', kind: handoff.kind, text: handoff.text, url: handoff.url, name: handoff.name, from: handoff.from }, location.origin);
    });
    window.postMessage({ source: 'clearterms-extension', type: 'hello' }, location.origin);
  });
})();
