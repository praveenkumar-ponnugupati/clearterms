# ClearTerms tests

| Command | What it checks | Uses AI quota? |
|---|---|---|
| `npm test` | Quote check and language handling in `contract-analysis.js`: quotes in every script match, invented or too-short quotes are rejected, browser language codes map correctly, all 18 languages reach the AI instructions. Also the local law notes, every interface language file in `i18n/` (complete, placeholders and names kept, right script; `node tests/check-i18n.js <code>` checks one), no dashes in the page's wording, and the True Cost Meter (`cost-meter.js`): amounts found in each language, the math, intro prices, and amounts the AI reports are dropped unless written in their quote. | No |
| `npm run test:languages` | For each language, a real review explained in that language and a chat question asked in it, using `samples/`. Checks the language of the explanation and the answer, and that every quote was verified. Add codes to test only some: `npm run test:languages -- hi ta zh-Hans`. | Yes, about 2 requests per language (36 for all). The live site shares the same free Gemini quota. |
| `python3 tests/browser-walkthrough.py [url]` | Uses the site like a visitor in a headless browser: homepage, AI review, a question, language menu, phone layout. Saves screenshots in `results/screenshots/`. | Yes, 1 review and 1 question |

## Samples

`samples/<language code>.txt` are short **made-up** agreements written for testing (gym, phone, internet, credit card, loan, rental, insurance), one per explanation language. They are safe to send to any AI service and to commit.

Real-world documents are kept in `test-agreements/` on the owner's computer only. They are not committed because some are copyrighted company documents.

## Results

`results/multilingual-2026-11-20.json` is the first full run: all 18 languages produced reviews and chat answers in the right language, with every quote verified in the original text. New runs of `test:languages` are saved next to it by date.

## Accessibility (`npm run test:a11y`)

Checks every screen (home, review input, summary, all points, agreement text, location dialog,
library) at desktop and phone sizes with axe-core against WCAG 2.2 AA, the standard ADA
compliance is usually judged by. It also checks what axe cannot: the first Tab reaches a
"Skip to main content" link, focus is visible, tap targets are at least 24px, and nothing
scrolls sideways at 320px wide (the same as 400% zoom). The AI request is blocked, so the page falls back to its basic check and no AI quota is used.
Start the server first (`npm start`). Results: `tests/results/accessibility.json`.

Automated checks find about a third of real problems. Before a launch, also try the site with
VoiceOver (Mac: Cmd+F5) or NVDA (Windows, free), keyboard only, and at 200% browser zoom.
