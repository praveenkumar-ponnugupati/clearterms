# ClearTerms Chrome extension

Spots terms and conditions while people sign up or apply (a terms pop-up, a scrolling terms box, a terms page,
or an "I agree to the Cardmember Agreement" checkbox with links) and shows a small **Review these terms** tab.
One click opens ClearTerms in a new tab with the terms, and the review starts on its own, using the person's
ClearTerms sign-in and plan.

## Privacy

- Terms are found on the device. Nothing leaves the page until the person clicks **Review**.
- Then the terms text (or, if the terms are only behind a link, that link) is handed to the ClearTerms site
  (`https://clearterms-brown.vercel.app`) and reviewed there like any pasted agreement.
- The hand-off waits in the extension's own storage for at most 2 minutes and is deleted when the ClearTerms page
  picks it up. The ClearTerms page accepts it only from itself.
- Permissions: `storage` only. The content script runs on web pages to look for terms; the extension does not
  read history, cookies or other tabs, and loads no code from the internet.

## Install for testing (no Web Store)

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose this `extension` folder.
4. Pin ClearTerms from the puzzle-piece menu so its icon is in the toolbar.

After changing a file here, click the reload icon on the ClearTerms card in `chrome://extensions`, then reload
the page you are testing.

## Files

| File | What it does |
| --- | --- |
| `manifest.json` | Chrome extension settings (Manifest V3) |
| `detect-core.js` | What counts as terms: agreement wording, agreement links, "I agree" wording (tested in `tests/extension.test.js`) |
| `content.js` | Runs on web pages: finds terms, shows the tab, collects the terms on click |
| `background.js` | Opens ClearTerms in a new tab with the terms |
| `handoff.js` | Runs on the ClearTerms site only: passes the terms to the page once it is ready |
| `popup.html`, `popup.js` | The toolbar button: what was found on this page, and Review |

## Next

- A side panel next to the page, instead of a new tab.
- Publishing on the Chrome Web Store (one time $5 developer registration, needs approval).
- Translations of the extension's own words (the ClearTerms review itself is already in 18 languages).
