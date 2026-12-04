// ClearTerms extension, toolbar popup: says what was found on this page and reviews it on request.
const status = document.getElementById('status'), btn = document.getElementById('review');

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab || !/^https?:/i.test(tab.url || '')) { status.textContent = 'ClearTerms works on web pages, not on this one.'; return; }
  chrome.tabs.sendMessage(tab.id, { type: 'scan' }, res => {
    if (chrome.runtime.lastError || !res) { status.textContent = 'Reload this page, then open ClearTerms again.'; return; }
    if (!res.found) { status.textContent = res.links ? 'No terms to review here yet. Open the terms or agreement link, then try again.' : 'No terms and conditions found on this page.'; return; }
    status.innerHTML = res.kind === 'link'
      ? '<b>Terms link found.</b> ClearTerms will open the agreement and review it.'
      : `<b>Terms found</b> (${Math.round(res.chars / 1000) || 1}k characters). ClearTerms will review them in a new tab.`;
    btn.disabled = false;
    btn.addEventListener('click', () => {
      btn.disabled = true;
      chrome.tabs.sendMessage(tab.id, { type: 'review' }, () => window.close());
    });
  });
});
