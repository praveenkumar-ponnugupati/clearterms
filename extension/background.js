// ClearTerms extension, background: opens ClearTerms in a new tab with the terms the person chose to review.
// The terms wait in this extension's own storage for at most 2 minutes, until the ClearTerms page picks them
// up (handoff.js), and are then deleted.
const SITE = 'https://clearterms-brown.vercel.app';

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg || msg.type !== 'handoff' || !sender.tab) return;
  const p = msg.payload || {};
  const handoff = {
    kind: p.kind === 'link' ? 'link' : 'text',
    text: typeof p.text === 'string' ? p.text.slice(0, 200000) : '',
    url: typeof p.url === 'string' && /^https?:\/\//i.test(p.url) ? p.url.slice(0, 2000) : '',
    name: typeof p.name === 'string' ? p.name.slice(0, 100) : '',
    from: typeof p.from === 'string' ? p.from.slice(0, 2000) : '',
    at: Date.now()
  };
  chrome.storage.local.set({ handoff }, () => chrome.tabs.create({ url: `${SITE}/#/app`, index: sender.tab.index + 1 }));
});
