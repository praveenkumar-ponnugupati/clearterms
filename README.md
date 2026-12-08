# ClearTerms

**Know what you're agreeing to, before you sign.**

ClearTerms reads a consumer agreement (a credit card agreement, a lease, an insurance policy, a subscription, a loan)
and explains it in plain language: what you must do, what it costs, whether it renews, how to cancel, the deadlines,
what happens to your data and which rights you give up. Every point is backed by the exact words from the agreement.

Live site: **https://clearterms-brown.vercel.app**

![ClearTerms in action: a sample credit card agreement reviewed, a topic opened with the exact words, a question answered, and a letter drafted](docs/media/ClearTerms_preview.gif)

## Contents

[The problem](#the-problem) · [The solution](#the-solution) · [Demo and promo video](#demo-and-promo-video) ·
[How to use or run it](#how-to-use-or-run-it) · [The data](#the-data) · [Evaluation results](#evaluation-results) ·
[How it works](#how-it-works) · [AI use](#ai-use) · [Sources](#sources) · [Reflection](#reflection)

## The problem

Every day people say yes to agreements they never really read: credit cards, leases, insurance, phone plans,
subscriptions, loans. These documents are long and written in legal language, and the terms that cost money or take
away rights (automatic renewal, cancellation fees, interest after an introductory period, arbitration, data sharing)
are easy to miss. The people hit hardest are those with the least time or support to read them: students, busy
parents, older adults and people reading in a second language.

General AI chatbots can summarise a contract, but they can also invent terms that are not there, and a reader has no
easy way to check. A summary that cannot be trusted is not much better than no summary.

## The solution

ClearTerms reads the agreement and explains it in plain language, in the reader's own language (18 languages), with
**every point backed by the agreement's exact words**, checked in code so the AI cannot show a made-up quote.

- A calm verdict first (standard, watch or careful) and one headline on when the agreement works well and when it
  gets costly.
- Seven topics everyone asks about: what you must do, costs, renewal, cancelling, deadlines, your data, your rights.
- What is ordinary for this kind of agreement is marked as ordinary, so readers are not alarmed by normal terms.
- Practical next steps: a question to ask, how to avoid a cost, how to cancel, a letter to send, calendar reminders.

ClearTerms explains agreements. It does not give legal advice, and it never says whether a term is legal or fair or
whether to sign.

## Demo and promo video

| Video | Link |
|---|---|
| **Promo video** (3 minutes, for a non-technical audience) | [`docs/media/ClearTerms_Ad_3min.mp4`](docs/media/ClearTerms_Ad_3min.mp4) |
| **Final presentation (demo)** | _Link to be added_ |

[![ClearTerms promo video (3 minutes)](docs/media/ClearTerms_Ad_poster.jpg)](docs/media/ClearTerms_Ad_3min.mp4)

The animation at the top of this page is a short cut from the promo video.

## How to use or run it

**Use it online (nothing to install):** open https://clearterms-brown.vercel.app, choose **Try a sample**, and pick
one of the six synthetic agreements, or paste, upload or link your own. Sign in with Google to save reviews and ask
more questions.

**Run it on your own computer** (Node.js 22 or newer):

```
git clone https://github.com/praveenkumar-ponnugupati/Ai-Powered-Contract-Review-Assistant.git
cd Ai-Powered-Contract-Review-Assistant
npm install
cp .env.example .env          # then put a free Gemini key after GEMINI_API_KEY=
npm start                     # open http://localhost:3210
```

A free Gemini key comes from https://aistudio.google.com/apikey. On Gemini's free tier Google may use the text sent to
improve its models, so only use the synthetic samples when running it this way. Sign-in, the Library and plans need
the Firebase setup in [GOOGLE_CLOUD_SETUP.md](GOOGLE_CLOUD_SETUP.md); without it the review and Ask still work.

**Run the tests:** `npm test` (no AI calls, no key needed).

## The data

ClearTerms is not trained on any data: it uses a general model (Gemini) with written instructions, and every answer is
checked against the agreement the reader gives it.

| Data | Where | What it is |
|---|---|---|
| Sample agreements | [`samples/`](samples/) and the credit card sample in `index.html` | **Synthetic.** Six made-up agreements written for this project (credit card, renters insurance, streaming subscription, home loan EMI, pet insurance, mortgage). Every company in them is fictional, and each file says so. |
| Test agreements | [`tests/samples/`](tests/samples/) | **Synthetic.** Short made-up agreements, one per language, used by the tests. |
| Real agreements | Not in this repository | Real company agreements were used for manual testing only and are kept off GitHub (they are copyrighted). |
| Consumer law notes | [`local-law/`](local-law/) | Short notes on US federal, California, New York State and New York City consumer law, written and checked by people, each linking its official source (see [Sources](#sources)). |
| Readers' agreements | Not stored | The agreement text is never saved. A finished review may be cached for 30 days, compressed and encrypted with a key made from the agreement itself, so stored data reveals nothing. Signed-in readers can choose to save reviews to their own Library. |

No private data, credentials or API keys are committed. Keys live in Vercel's settings, and Google Cloud access is
keyless.

## Evaluation results

| What was evaluated | How | Result |
|---|---|---|
| Correctness of the code | `npm test`: 113 automated tests (quote check, every language's script, review parts and merging, cache, plans, budget, streaming, drafts, translations) | **113 of 113 pass** |
| Made-up quotes | Every quote the AI returns is matched against the agreement text; points whose quote is not there are dropped | Checked on every review in production; no unchecked quote can reach the page |
| 17 explanation languages | `npm run test:languages`: a real review and a chat question in each language on the synthetic test agreements ([results](tests/results/multilingual-2026-11-20.json), 20 Nov 2026, Gemini 3.5 Flash and Flash-Lite) | All 17 languages answered in the right language; **69 findings, 0 quotes dropped** |
| Speed | Timing records on the live site for one sample agreement (Gemini 3.8 Flash on Vertex AI) | Full review went from **about 33 s** (one request) to **about 12 s** (9 parallel requests); the verdict shows in **about 4 s**; a repeat of the same agreement returns in **about 0.1 s** from the cache |
| Cost | The budget meter's token count for the same run | **About $0.05** per parallel review at the current price |
| Accessibility | `npm run test:a11y`: axe-core against WCAG 2.2 AA on 8 screens at desktop and phone size ([results](tests/results/accessibility.json)) | **0 violations on 16 screen checks**; a few small tap targets flagged on the summary screen |

**Limits of this evaluation:** we have not yet measured how many of the important clauses ClearTerms finds compared
with a lawyer's reading of the same agreements (recall), and the translations of the interface have not been reviewed
by native speakers. Both are the next evaluation steps.

## Who it is for

Students, busy parents, older adults and people reading in a second language: anyone who has said "I agree"
without really reading.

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

## Deploying

Merging to `main` deploys the live site on Vercel. Settings, keyless Google Cloud access and the checks to run after a
deploy are in [DEPLOY.md](DEPLOY.md); Google Cloud and Firebase setup is in [GOOGLE_CLOUD_SETUP.md](GOOGLE_CLOUD_SETUP.md).

Secrets (keys, service accounts, `.env`) are never committed; settings live in Vercel.

## For the team

[`docs/ClearTerms-project-memory.html`](docs/ClearTerms-project-memory.html) (also as
[`.txt`](docs/ClearTerms-project-memory.txt) and [`.md`](docs/CLEARTERMS-PROJECT-MEMORY.md)) explains the product,
the decisions behind it and how each part works, in a form that can be read or given to an AI assistant.

## AI use

| AI tool | Used for | How the output was checked |
|---|---|---|
| **Claude Code** (Anthropic, Claude Opus models) | Writing and changing most of the code (server, page, tests), the interface design, the synthetic sample agreements, the first drafts of the interface translations, the documentation and this README, the README animation (cut from the promo video with ffmpeg), and cleaning keys out of the git history | Every change was run against `npm test`, then checked on the live site after deploying (screenshots and real reviews of the samples); translations are checked by `tests/check-i18n.js` for completeness and script, and still need native-speaker review |
| **Gemini** (Google: 3.8 Flash on Vertex AI in production; 3.5 Flash through Google AI Studio earlier) | The AI inside the product: reading agreements, writing the review, answering questions, drafting letters | Every quote is checked against the agreement in code and dropped if it is not there; answers must match a fixed JSON format; the language test above checks the answer language |

## Sources

**Consumer law and help links** (in [`local-law/`](local-law/); only official publishers or the Legal Information
Institute are allowed, enforced by `npm test`):

- Legal Information Institute, Cornell Law School: https://www.law.cornell.edu/
- U.S. Government Publishing Office: https://www.govinfo.gov/
- Electronic Code of Federal Regulations: https://www.ecfr.gov/
- California Legislative Information: https://leginfo.legislature.ca.gov/
- New York State Senate (laws of New York): https://www.nysenate.gov/legislation
- Rules of the City of New York: https://rules.cityofnewyork.us/
- Federal Trade Commission, report fraud: https://reportfraud.ftc.gov/
- Consumer Financial Protection Bureau, submit a complaint: https://www.consumerfinance.gov/complaint/

Each note in `local-law/regions/*.json` links the exact page it is based on and the date a person last checked it.

**Software and services:**

- Gemini on Vertex AI, Google Cloud: https://cloud.google.com/vertex-ai/generative-ai/docs
- Vertex AI OpenAI-compatible endpoint: https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/call-vertex-using-openai-library
- Google AI Studio (Gemini API keys): https://aistudio.google.com/
- Firebase Authentication and Cloud Firestore: https://firebase.google.com/docs
- Gmail API: https://developers.google.com/gmail/api
- Vercel (hosting and functions): https://vercel.com/docs
- pdf.js (Mozilla): https://github.com/mozilla/pdf.js
- Tesseract.js: https://github.com/naptha/tesseract.js
- mammoth.js: https://github.com/mwilliamson/mammoth.js
- heic2any: https://github.com/alexcorvi/heic2any
- axe-core (accessibility testing): https://github.com/dequelabs/axe-core
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

**Research:** the market and feature research behind the product is in [`research_notes/`](research_notes/) and
[`reports/`](reports/), with the URL of every source it cites.

## Reflection

**What worked**

- **Checking quotes in code, not trusting the AI.** Requiring an exact quote for every point and dropping any quote
  that is not in the agreement turned "the AI says so" into something a reader can verify. It is the feature that
  makes the product trustworthy.
- **Splitting one big request into nine small ones.** Asking for the verdict, the details and each topic at the same
  time cut a review from about 33 to about 12 seconds, with the verdict at about 4 seconds, without a more expensive
  model.
- **Plain language and calm verdicts.** Marking ordinary terms as ordinary, and saving "careful" for unusual ones,
  made reviews useful instead of alarming.
- **Keyless cloud access and a hard budget.** Vercel signs in to Google Cloud without a stored key, and a budget meter
  caps AI spending, which made it safe to put the site online early.

**What didn't**

- **The first version was slow.** One large request took about half a minute, and people did not wait for it. Speed had
  to be designed in later (parallel parts, streaming, cache).
- **The first Ask answers were confusing.** They sometimes opened with "the agreement does not say" and then answered
  anyway, and showed raw formatting. Clearer instructions, cleaning the answer and streaming fixed it.
- **A real company's agreement was used as the first sample.** It had to be replaced with a synthetic one, and the
  promo video still shows the old sample.
- **An old key ended up in the git history** and had to be removed by rewriting history.
- **The Chrome extension** that would spot terms while people sign up worked as a prototype but was paused to focus on
  the main site.
- **Gmail sending** uses an unverified Google app, which limits it to 100 users until Google verifies it.

**What we would do differently**

- Build a labelled test set first (agreements with the clauses a lawyer would flag) to measure how much ClearTerms
  finds, not only whether what it shows is correct.
- Use only synthetic samples and keep secrets out of the repository from the first commit.
- Design for speed from the start: stream results and split the work before adding features.
- Get native speakers to review translations as each language is added, not at the end.
- Split the single-page frontend into modules earlier, so a team can work on it in parallel.

## License

Apache 2.0, see [LICENSE](LICENSE).
