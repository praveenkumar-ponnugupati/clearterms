# ClearTerms

**Know what you're agreeing to, before you sign.**

ClearTerms reads a consumer agreement (a credit card agreement, a lease, an insurance policy, a subscription, a loan)
and explains it in plain language: what you must do, what it costs, whether it renews, how to cancel, the deadlines,
what happens to your data and which rights you give up. Every point is backed by the exact words from the agreement.

Live site: **https://clearterms-brown.vercel.app**

## See it in action

![ClearTerms in action: a sample credit card agreement reviewed, a topic opened with the exact words, a question answered, and a letter drafted](docs/media/ClearTerms_preview.gif)

Watch the full 3 minute introduction with sound: [`docs/media/ClearTerms_Ad_3min.mp4`](docs/media/ClearTerms_Ad_3min.mp4)

[![ClearTerms introduction video (3 minutes)](docs/media/ClearTerms_Ad_poster.jpg)](docs/media/ClearTerms_Ad_3min.mp4)

## Who it is for

Students, busy parents, older adults and people reading in a second language: anyone who has said "I agree"
without really reading. The review is written in the reader's language (18 languages), while quotes stay exactly as
written in the agreement.

ClearTerms explains agreements. It does not give legal advice, and it never says whether a term is legal or fair or
whether to sign.

## What people can do

| Feature | What it does |
|---|---|
| **Add an agreement** | Paste text, open a link, or upload a PDF, Word file, web page or photo (photos and scans are read with OCR in the browser) |
| **Try a sample** | Six made-up agreements: credit card, renters insurance, streaming subscription, home loan (EMI), pet insurance, mortgage |
| **Results dashboard** | A verdict (standard, watch or careful) with one calm headline, then seven topic tiles: must do, costs, renewal, cancel, deadlines, data, rights |
| **Topic drawer** | Each point in plain language, why it matters, a question to ask, how to avoid the cost, and whether the term is typical |
| **Exact quotes** | Every point shows the agreement's own words; "View full agreement" opens the text with the quote highlighted |
| **Costs** | Every amount the reader could pay: regular, one time, conditional (late or early cancellation fees) and deposits |
| **How to cancel** | The cancellation steps as the agreement states them |
| **Ask** | Questions answered from the agreement, short and direct, streamed word by word |
| **Letter drafts** | A polite request to change a term, cancel, or ask a question, written from the agreement's own facts |
| **Send from your own Gmail** | Drafts and review summaries are sent from the reader's own Gmail account (nothing is stored on our server) |
| **Calendar reminders** | Key dates and deadlines added to Google Calendar in one click |
| **Help by country** | Links to official consumer help for the reader's country |
| **Library** | Signed-in readers save reviews and questions to their account |
| **Plans** | Free, Basic, Plus and Pro, with monthly limits on reviews, questions, saved items and pages |

## How it works

```
Browser (index.html)                         Vercel Function (api/index.js → app.js)                Google Cloud
─────────────────────                        ───────────────────────────────────────                 ────────────
add agreement  ──POST /api/analyze──▶  sign-in check, plan limit, budget reserve
                                       locked cache lookup ───────────────────────────────▶  Firestore
                                       9 requests at the same time ───────────────────────▶  Vertex AI
                                         verdict · details · 7 topics                         (Gemini 3.8 Flash)
                                       check every quote against the agreement
show results as they arrive ◀─stream─  merge, save to cache, record timing and cost ─────▶  Firestore
```

- **Parallel review.** Agreements up to about 15 pages are reviewed by 9 requests at the same time (a verdict part,
  a details part and one per topic). The verdict appears in about 4 seconds and the full review in about 12 seconds.
  Longer agreements, or a failed part, use a single full review instead.
- **No made-up quotes.** Every quote is checked against the agreement text; a point whose quote is not really in the
  agreement is dropped before anyone sees it.
- **Locked review cache.** The same agreement reviewed again comes back in about 0.1 seconds. Reviews are compressed
  and encrypted (AES-256-GCM) with a key made from the agreement itself, so the stored data reveals nothing; the
  agreement text is never stored. Reviews expire after 30 days.
- **Guarded instructions.** The agreement is treated as quoted material, never as instructions, so hidden text in an
  agreement cannot change the review.
- **Spending limits.** A budget meter reserves the most a request could cost before calling the AI and settles the
  real cost afterwards, so the monthly AI budget is never exceeded.

## Technology

| Part | Built with |
|---|---|
| Frontend | One page (`index.html`): plain HTML, CSS and JavaScript, no framework and no build step |
| Translations | `i18n/*.json`, 18 languages |
| In-browser file reading | pdf.js, mammoth (Word), Tesseract.js (OCR), heic2any (iPhone photos) |
| Backend | Node.js 22+, no web framework; one Vercel Function |
| AI | Gemini 3.8 Flash on Vertex AI (backup: Gemini 3.5 Flash), through Vertex's OpenAI-compatible endpoint |
| Google Cloud access | Keyless: Vercel's identity is exchanged for short-lived Google Cloud tokens (Workload Identity Federation) |
| Sign-in | Firebase Authentication (Google) |
| Database | Cloud Firestore: usage, plans, review cache, metrics, Library |
| Hosting | Vercel |

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The whole web page |
| `api/index.js` | The Vercel Function that serves every API route |
| `app.js` | Routes: `/api/analyze`, `/api/chat`, `/api/draft`, `/api/plan`, `/api/fetch-url`, `/api/me`, `/api/account`, `/health`, `/config` |
| `ai-service.js` | Reviews, Ask, drafts, the parallel review, cache, budget and metrics |
| `contract-analysis.js` | The AI instructions, answer formats, quote checks and merging the parts of a review |
| `llm-adapter.js` | Calls to the AI service, retries and backup model |
| `auth.js` | Firebase sign-in checks and Firestore storage |
| `plans.js` | Plan limits |
| `review-cache.js` | Encryption for the locked review cache |
| `cost-meter.js` | Cost estimates shared by the page and the server |
| `url-fetch.js` | Fetching agreements from links (public addresses only) |
| `local-law/` | Consumer help links by country |
| `samples/` | Made-up sample agreements |
| `i18n/` | Translations |
| `tests/` | Automated tests (`npm test`) |
| `docs/` | Project memory for the team, and the introduction video |
| `extension/` | Chrome extension prototype (paused) |

## Running the tests

```
npm install
npm test
```

## Deploying

Merging to `main` deploys the live site on Vercel. Settings, keyless Google Cloud access and the checks to run after a
deploy are in [DEPLOY.md](DEPLOY.md); Google Cloud and Firebase setup is in [GOOGLE_CLOUD_SETUP.md](GOOGLE_CLOUD_SETUP.md).

Secrets (keys, service accounts, `.env`) are never committed; settings live in Vercel.

## For the team

[`docs/ClearTerms-project-memory.html`](docs/ClearTerms-project-memory.html) (also as
[`.txt`](docs/ClearTerms-project-memory.txt) and [`.md`](docs/CLEARTERMS-PROJECT-MEMORY.md)) explains the product,
the decisions behind it and how each part works, in a form that can be read or given to an AI assistant.

## License

Apache 2.0, see [LICENSE](LICENSE).
