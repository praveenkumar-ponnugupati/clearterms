// ClearTerms extension, on every page: looks for terms and conditions (a pop-up, a scrolling terms box, a
// terms page, or "I agree" with links to the agreement) and shows a small "Review these terms" tab.
// Everything here runs on this device. Nothing is sent anywhere until the person clicks Review; then the
// terms (or the link to them) are handed to ClearTerms in a new tab.
(() => {
  if (window.top !== window || window.__clearTermsLoaded) return;
  window.__clearTermsLoaded = true;
  const D = window.ClearTermsDetect;
  const MAX_CHARS = 200000;
  const dismissKey = 'clearterms-dismissed';

  const visible = el => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) return false;
    const st = getComputedStyle(el);
    return st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) > 0.05;
  };
  const textOf = el => (el.innerText || '').replace(/\u00a0/g, ' ').trim().slice(0, MAX_CHARS);

  // The best terms on the page right now: { kind: 'text', text } or { kind: 'link', url }, or null.
  function scan() {
    const found = { container: null, page: null, links: [], agree: false };
    // 1. Pop-ups and boxes that hold terms: dialogs, and anything that scrolls on its own.
    const boxes = new Set(document.querySelectorAll('[role="dialog"],[role="alertdialog"],[aria-modal="true"],dialog[open],[class*="modal" i],[id*="terms" i],[class*="terms" i],[class*="disclosure" i],[class*="agreement" i]'));
    const all = document.querySelectorAll('div,section,article,aside');
    for (let i = 0; i < all.length && i < 4000; i++) {
      const el = all[i];
      if (el.scrollHeight > el.clientHeight + 40 && el.clientHeight > 80) {
        const oy = getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll') boxes.add(el);
      }
    }
    for (const el of boxes) {
      if (el === document.body || el === document.documentElement || !visible(el)) continue;
      const text = textOf(el);
      if (!D.isTermsText(text)) continue;
      // Prefer the box that is most agreement-like, then the longer one.
      const score = D.legalScore(text).hits + (D.namesTerms(text.slice(0, 400)) ? 20 : 0);
      if (!found.container || score > found.container.score) found.container = { text, score };
    }
    // 2. A whole terms page (the title or first heading names an agreement, and the page reads like one).
    const heading = (document.querySelector('h1') || {}).innerText || '';
    if (D.namesTerms(document.title) || D.namesTerms(heading)) {
      const main = document.querySelector('main,article,[role="main"]') || document.body;
      const text = textOf(main);
      if (D.isTermsText(text, 1500)) found.page = { text };
    }
    // 3. Links to the agreement, and an "I agree" / "By clicking ... you agree" next to them.
    const seen = new Set();
    for (const a of document.querySelectorAll('a[href]')) {
      const w = D.linkWeight(a.innerText || a.getAttribute('aria-label') || a.title, a.href);
      if (!w || seen.has(a.href) || !/^https?:/i.test(a.href)) continue;
      seen.add(a.href);
      found.links.push({ url: a.href, label: (a.innerText || '').trim().slice(0, 120), weight: w });
    }
    found.links.sort((a, b) => b.weight - a.weight);
    for (const el of document.querySelectorAll('label,p,span,div')) {
      if (el.children.length > 6) continue;
      const t = (el.innerText || '').slice(0, 400);
      if (t && D.isAgreeText(t) && D.namesTerms(t + ' terms') && visible(el)) { found.agree = true; break; }
    }
    return found;
  }
  // What to review: the terms box, else the terms page, else the strongest agreement link (only when the page
  // asks the person to agree, or is a form: sign-ups and applications).
  function pick(found) {
    if (found.container) return { kind: 'text', text: found.container.text };
    if (found.page) return { kind: 'text', text: found.page.text };
    const formish = found.agree || document.querySelector('form input:not([type=hidden]),form select');
    const best = found.links.find(l => l.weight === 2);
    if (best && formish) return { kind: 'link', url: best.url, label: best.label };
    return null;
  }

  // The small tab, in its own shadow root so the page's styles can't change it (and it can't change the page).
  let host = null;
  function showBadge(choice) {
    if (sessionStorage.getItem(dismissKey) === '1') return;
    if (host) { host.dataset.kind = choice.kind; return; }
    host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;right:18px;bottom:18px;z-index:2147483647';
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = `<style>
      .t{display:flex;align-items:center;gap:10px;font:600 14px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0a0f1a;color:#fff;border-radius:14px;padding:10px 10px 10px 12px;box-shadow:0 10px 30px #0a0f1a40;max-width:340px;animation:in .25s ease-out}
      @keyframes in{from{transform:translateY(12px);opacity:0}}
      @media (prefers-reduced-motion:reduce){.t{animation:none}}
      .m{width:28px;height:28px;border-radius:8px;background:#047857;display:grid;place-items:center;flex:none}
      .m svg{width:16px;height:16px}
      .x{flex:1;min-width:0}.x b{display:block;font-size:13px}.x span{display:block;font-weight:500;font-size:12px;color:#ffffffb3;margin-top:2px}
      button{font:inherit;border:0;border-radius:10px;cursor:pointer}
      .r{background:#6ee7b7;color:#0a0f1a;padding:8px 12px;font-weight:700}.r:hover{background:#a7f3d0}.r:focus-visible,.c:focus-visible{outline:3px solid #fff;outline-offset:2px}
      .c{background:transparent;color:#ffffffb3;width:28px;height:28px;font-size:18px;line-height:1}.c:hover{color:#fff}
    </style><div class="t" role="region" aria-label="ClearTerms"><div class="m" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div class="x"><b>Terms found on this page</b><span>See what matters before you agree</span></div><button class="r" type="button">Review</button><button class="c" type="button" aria-label="Hide for this site">&times;</button></div>`;
    root.querySelector('.r').addEventListener('click', review);
    root.querySelector('.c').addEventListener('click', () => { sessionStorage.setItem(dismissKey, '1'); host.remove(); host = null; });
    document.documentElement.appendChild(host);
  }

  // Hand the terms to ClearTerms: the background script opens it in a new tab with them.
  function review() {
    const choice = pick(scan());
    if (!choice) return { ok: false };
    const name = (document.title || location.hostname).replace(/\s+/g, ' ').trim().slice(0, 100);
    chrome.runtime.sendMessage({ type: 'handoff', payload: { ...choice, name, from: location.href } });
    return { ok: true, kind: choice.kind };
  }

  let timer = 0, runs = 0;
  function check() {
    if (runs++ > 60) return; // pages that never stop changing: stop looking after a while
    const choice = pick(scan());
    if (choice) showBadge(choice);
  }
  check();
  // Terms pop-ups often appear later (after a click or a step in the form).
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(check, 1200); })
    .observe(document.documentElement, { childList: true, subtree: true });

  // The toolbar button asks this page what it found, or to review it.
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg && msg.type === 'scan') {
      const found = scan(), choice = pick(found);
      reply({ found: Boolean(choice), kind: choice ? choice.kind : null, chars: choice && choice.text ? choice.text.length : 0, links: found.links.length });
    } else if (msg && msg.type === 'review') {
      reply(review());
    }
  });
})();
