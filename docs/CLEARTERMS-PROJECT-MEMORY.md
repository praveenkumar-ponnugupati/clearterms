# ClearTerms: project memory

The shared knowledge file for the ClearTerms team. It explains what the product is, how it is built, how it works, why things are the way they are, the rules we work by, and what is left to do. It is written so that a person, or an AI assistant given this file, can understand the project and keep working on it.

- **As of:** December 4, 2026
- **Live site:** https://clearterms-brown.vercel.app
- **Code:** GitHub `praveenkumar-ponnugupati/Ai-Powered-Contract-Review-Assistant`; work happens on branch `dev-v2` and is merged into `main` through pull requests.
- **Not covered here:** the experimental browser extension in `extension/`, which is on hold.

---

## 1. The product

**ClearTerms explains consumer agreements in plain language before people sign them.** Examples are credit card applications, leases, gym memberships, subscriptions, waivers and terms of service. People paste text, upload a file (PDF, Word, text, photos of pages) or paste a link, and get:

- a **verdict**: one of three calm levels, never "safe" or "unsafe":
  - "Standard terms"
  - "A few things to watch"
  - "Read carefully before signing"
- a one-line headline, such as "Low cost if you pay in full each month; expensive if you carry a balance or take cash out"
- a **dashboard of 8 topics**, each with a status and a short answer:
  - Costs
  - Renewal
  - Cancelling
  - Deadlines
  - Your data
  - Your rights
  - You must
  - In your favor
- **"What matters most"**: the top 3 points, each with how to avoid the problem and, when unusual, what to ask the company to change
- the exact words from the agreement behind every point (every quote is checked against the text)
- costs, key dates (with calendar export), local consumer-law notes, a "Before you sign" checklist, questions to ask the company, and "Where to get help" links
- **actions**: a step-by-step cancel guide, ready-to-send letters (cancellation, arbitration opt-out, data request, "please change this term"), sending them from the user's own Gmail, and Google Calendar reminders
- **Ask**: a chat that answers questions about the agreement
- **Library**: saved agreements with their reviews and questions (in the account when signed in, otherwise in the browser)

**Who it is for:** everyday consumers, including teenagers, older adults and people reading in a second language. Wording is plain, short and calm, and is meant to inform, not alarm.

**Commercial goal:** ClearTerms will be sold. Every decision is judged by production quality, trust, privacy and margins.

**Legal line (important):** ClearTerms is **not a lawyer** and must never:
- say a term is legal, illegal, enforceable, fair or safe
- tell people whether to sign

It explains what the agreement says, what it can mean in practice, and what the person can do or ask. Doing more would count as giving legal advice, which only licensed lawyers may do, and would be a legal liability for us. Disclaimers appear on the results page.

**Interface languages:** 18 in total. English plus Spanish, Portuguese, French, Haitian Creole, Russian, Simplified and Traditional Chinese, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Urdu. Urdu is written right to left. The AI also writes its review in the reader's language.

---

## 2. Technology at a glance

| Part | What we use |
|---|---|
| Frontend | One file, `index.html`: inline CSS, the markup, and one script. No build step and no framework. Translations load from `i18n/{code}.json`. |
| Backend | Node.js 22, plain `http`, shared by `server.js` (local) and `api/index.js` (a Vercel serverless function). |
| Hosting | Vercel, Hobby plan, team `praveenkumar-ponnugupati`, project `clearterms`. Merging to `main` deploys automatically. |
| AI | **Gemini 3.8 Flash** on **Google Vertex AI** (global endpoint), through its OpenAI-compatible API (`llm-adapter.js`). A cheaper fallback model is used if Flash is unavailable. |
| Google Cloud | Project **`clear-terms-512318`**, the only project we use. Vercel signs in to Google Cloud with **Workload Identity Federation** (OIDC), so no keys are stored anywhere (`vercel-google-auth.js`, `google-token.js`). |
| Sign-in and data | Firebase Authentication (Google sign-in) and Firestore, in the same project. |
| AI framework for new features | **Genkit (JavaScript)** is the chosen framework for new AI features. Adopt it gradually and keep the budget meter and quote checks. |
| Tests | `npm test`, which runs Node's built-in test runner. Every AI test uses a stand-in AI server, so tests never cost money. |

### Main files

| File | Role |
|---|---|
| `index.html` | The whole site: home page, review app, results dashboard, library, dialogs, all client logic |
| `app.js` | HTTP routes: `/health`, `/config`, `/api/analyze`, `/api/chat`, `/api/draft`, `/api/plan`, `/api/fetch-url`, `/api/local-law`, `/api/regions`, `/api/me`, `DELETE /api/account`. Also checks the request's origin and streams answers as NDJSON. |
| `ai-service.js` | Everything about AI requests: plan checks, limits, the monthly budget, the review cache, the parallel review, questions, drafted messages, metrics |
| `contract-analysis.js` | The AI's instructions (prompts), the JSON answer formats, and parsing; the **quote check** (`findQuote`), the parallel-review parts and merging, the quick look, drafts. Also runs in the browser. |
| `llm-adapter.js` | OpenAI-compatible client: retries, fallback model, streaming, the thinking level (`reasoning_effort`, retried without it if a service rejects it) |
| `plans.js` | Subscription plans and their limits |
| `review-cache.js` | The locked (encrypted) 30-day review cache |
| `auth.js` | Firebase sign-in checks and Firestore access (usage counts, plans, spending, cache, metrics, account deletion) |
| `cost-meter.js` | Adds up the costs written in an agreement over a chosen number of months (shared by the server and the page) |
| `local-law/` | Consumer-law notes by place (`US`, `US-CA`, `US-NY`, `US-NY-NYC`) and location lookup |
| `url-fetch.js` | Safe download of a linked page or PDF (blocks private addresses) |
| `firestore.rules` | Who can read and write what in Firestore |
| `DEPLOY.md`, `GOOGLE_CLOUD_SETUP.md` | Setup and deployment steps, and the list of Vercel settings |
| `tests/` | Automated tests; `check-i18n.js` validates translation files |

---

## 3. How a review works

### 3.1 Two kinds of review
1. **Quick check (on the device, no AI, free, unlimited):** rules that spot common risky wording. It runs in the browser, and nothing is sent anywhere. It fills the same dashboard with simpler data.
2. **AI review:** runs on the server. It needs sign-in and uses the plan's allowance (see section 5).

### 3.2 The AI review: parallel for most agreements
- **Up to 45,000 characters (about 15 pages):** 9 requests go out at the same time:
  - **7 topic requests:** must do, costs, renewal, cancel, deadlines, data, rights. Each returns a status (`unusual`, `watch`, `normal` or `not_mentioned`), a short answer of at most 8 words, and up to 5 points for that topic.
  - **A verdict part:** type of agreement, summary, verdict, in your favor. Small, so the verdict shows first.
  - **A details part:** scenarios, topics not mentioned, costs, how to cancel.
  - All 9 start with the same instructions and agreement text, with the task last, so Google can reuse what it already read. All think at "low".
  - The parts are **merged**: most serious points first, a point found by two topics kept once, quotes checked.
  - **If any part fails,** the page is told to start over and one full single review runs instead.
- **Longer agreements:** one full review request ("medium" thinking), streamed, plus a small **quick look** request sent at the same time. The quick look gives the verdict, the tiles and "in your favor" within seconds.
- **Own API key users** (an older option) always get the single review.

### 3.3 Trust: every quote is checked
- The AI must copy each "quote" exactly from the agreement.
- `findQuote` checks each quote against the normalized text, so case, spacing, curly quotes and dash styles don't matter, and Chinese and Thai spacing is handled.
- **Points, benefits, scenarios, topic answers and cancel steps whose quote isn't found are not shown.**
- On the page, "Show in agreement" opens the agreement in a side drawer with the words highlighted.

### 3.4 Streaming to the page
- Reviews and questions stream as NDJSON lines.
- Review events:
  - `summary`
  - `glance` (verdict, tiles)
  - `topic` (one tile is done)
  - `point` (one checked point)
  - `restart` (parallel review fell back to a single review)
  - `done` (the full review)
  - `error`
- Questions stream `answer` pieces, then `done`.

### 3.5 The review cache (locked, 30 days)
- The same agreement reviewed again, with the same text, language, model and instructions, is answered **instantly from a cache**. It uses no AI, no allowance and no budget. Sign-in and page limits still apply.
- **The agreement text is never stored.**
  - The review is gzip-compressed and encrypted with AES-256-GCM, using a key derived (HMAC) from the agreement text plus a server secret.
  - Its storage id is derived the same way with a different label. Only someone who sends the exact same text can find and open it.
- Expiry is enforced when read, and Firestore deletes expired entries through a TTL policy on `reviewCache.expiresAt`.
- A reused review says so in its note.

### 3.6 Questions (Ask)
- The answer streams word by word, at "low" thinking.
- It's written in a "contract reviewer explaining to a client" style:
  - the direct answer in the first sentence
  - then the section, the exact words, what it means in practice, and any option the agreement gives
  - under 150 words, plain text and "- " lists, no markdown
- The page sends short **review notes** (verdict and top points) with each question.
- "Is it safe / should I sign?" gets one sentence saying ClearTerms can't decide that, then the 2 or 3 points that matter most, with quotes, and a question to ask.
- The server removes leftover markdown, and drops a "doesn't say" opening when the answer then answers anyway.
- Questions and answers are saved with the agreement; the label "Saved in your Library →" opens the Library.

### 3.7 Ready-to-send messages (`POST /api/draft`)
- Types:
  - cancellation letter
  - arbitration opt-out letter
  - data and marketing request
  - "please change this term" email
- Written in the **agreement's language**, because the message goes to the company. The notes about what to check are in the reader's language.
- Unknown details are placeholders like [Your name]. A "send to" address is shown only if it really appears in the agreement.
- Counted like one question.
- The user can copy the message, open it in their email app, or send it from their own Gmail (section 3.8).

### 3.8 Sending from the user's own Gmail
- "Send from my Gmail" (with a confirm step), "Email it to me", and "Email me this review" (a plain-text copy to themselves).
- The first use asks Google for the **`gmail.send`** permission, through Firebase re-authentication with the same account.
- **The access token stays only in the page's memory for under an hour, is cleared on sign-out, and never reaches our server.** The browser sends straight to the Gmail API.
- The Gmail API is enabled in `clear-terms-512318`, and the scope is added on the consent screen.
- **Until Google verifies the app,** users see "Google hasn't verified this app" (Advanced → continue), and at most 100 users can grant the permission.
- **Never** switch the sign-in app to "Testing" mode: it would block everyone else from signing in.

### 3.9 Reminders
- "Add to Google Calendar" creates one link per key date: end of trial or intro rate, last day to give notice, minimum term end, opt-out deadline. There is also a calendar file (.ics) download with reminders 7 days before.
- Server-sent email reminders were **deliberately not built:** sending from the user's Gmail later would mean storing their send permission on our server.

---

## 4. The results page (layout)

**Tabs:** Summary, All points, Ask. Ask appears when the AI is available. The old "Agreement text" tab was removed; the text opens in the drawer instead.

**The Summary tab, top to bottom:**
1. **Verdict panel:** level badge and headline, plus a total-cost fact when known. "Depending on what you do" scenarios sit beside it on wide screens.
2. **At a glance:** the 8 topic tiles (4 columns on desktop, 2 on phones).
   - Status always shows as an icon plus words, never colour alone: Unusual, Worth checking, Looks normal, Not mentioned, In your favor.
   - While the AI works, tiles show placeholders, then fill in from the quick look or the topic parts; a spinner means not yet confirmed.
   - Clicking a tile opens a **drawer**: a side panel on desktop, a draggable bottom sheet on phones. Its motion follows Apple's interaction guidelines and respects "reduce motion".
3. **What matters most:** top 3 points, each with a "Normal for this kind of agreement" or "Unusual" tag, "How to avoid it", "Ask them to change it" (with "Write this request →"), and "See exact words".
4. **Cost card** (the cost meter), **key dates** (calendar), **local laws**, **"Before you sign"** (opt-out steps and questions to copy), **"Where to get help"** (official consumer services by country; every address was checked to load).

**Under the title:** "View full agreement", plus Save and "Email me this review".

**All points:** grouped by topic in two stacked columns (no gaps), with filters (All, Important, Also check, Good to know) and "Expand all".

**Design:** "Design v2" (PR #15).
- Inter font, high contrast, a dark "night" hero, and colour tokens on `:root`.
- Brand colours: emerald (`#047857`) and mint (`#6ee7b7`).
- The design skills used were **dataviz** (status colours and tiles) and **apple-design** (drawers, sheets, motion).
- Screenshots are taken with headless Chrome. Phone checks use 390px iframes.

---

## 5. Subscription plans (live, no payments yet)

| | Free | Basic $4.99/mo | Plus $9.99/mo | Pro $12.99/mo |
|---|---|---|---|---|
| AI reviews per month | 3 | 15 | 40 | 60 |
| AI questions per month (drafts count here) | 10 | 100 | 250 | 400 |
| Saved agreements | 3 | 50 | unlimited | unlimited |
| Longest document | 20 pages | 50 pages | 150 pages | 300 pages |
| Quick check | unlimited | unlimited | unlimited | unlimited |
| Coming soon | | | compare versions, deadline reminders, ask across library | Plus features, legal checks, deeper review, PDF report |

**How plans work:**
- Turned on with `PLANS_ENABLED=true` in Vercel Production on 2026-12-04.
- A page counts as 3,000 characters. The AI review has a hard cap of 200,000 characters, so Plus and Pro can't yet use their full page limits.
- **Checks on the server, before any AI call, in this order:**
  1. signed in
  2. document within the plan's page limit
  3. allowance left this month (a Firestore transaction on `usage/{uid}_{YYYY-MM}_{kind}`)
  4. the daily total across everyone
  5. the $10 monthly budget
- A request that fails, or is stopped by the budget, is **given back** (it doesn't use the allowance).
- The plan is stored at `plans/{uid}`. **Only the server can write it.** A cancelled or expired plan falls back to Free.
- `PLAN_OVERRIDES=<uid>:<plan>` gives test accounts a plan. Use account ids only, never email addresses.
- `GET /api/plan` returns the plans, the user's current plan, and this month's usage.
- **The page** shows:
  - the plans section on the home page (paid plans say "Coming soon")
  - this month's usage in the account menu
  - "See plans" prompts when a limit is reached
- **The saved-agreement limit is checked only in the browser for now.** A server-side check is planned with the payments work.

**Margins:**
- At January 2027 prices (Gemini 3.8 Flash $1.50 / $7.50 per million input / output tokens), each paid plan leaves about $2.50 to $4.50 a month even at full use, after AI cost and payment fees.
- The parallel review costs about $0.05 to $0.06 per review, more than the older single review, so recheck margins before launch.
- The plan document is a Claude Doc titled "ClearTerms subscription plans".

---

## 6. Money, budget and measured performance

**$10 monthly hard stop:** `AI_MONTHLY_BUDGET_USD=10`, plus a $10 Google Cloud budget alert.
- **Never change either without the owner's explicit confirmation.**
- Before each request the server **reserves** the most that request could cost (all 9 parallel parts plus a possible fallback), and refuses the request if the reservation could pass the budget.
- Afterwards the reservation is **settled** to the actual cost from token counts. Spending is kept in Firestore `spend/{YYYY-MM}`.
- Visitors are never told about the budget; they see "AI reviews are paused for now. The quick check still works."

**Prices used** (per million tokens, input / output): $0.75 / $3.75 until 2026-12-31, then $1.50 / $7.50. Thinking tokens count as output.

**Timing records:**
- Each request records its timings and token counts, with no text and no account, in Firestore `reviewMetrics` (deleted after 90 days by a TTL policy) and in logs as `[metrics]`.
- Fields: mode (`parallel`, `single`, `single-fallback`), total ms, first point, summary, each part's time, input / output / thinking tokens, cost, characters, language, plan.

**Measured (8,334-character lease and credit card sample):**

| Version | Verdict on screen | Full review | Cost |
|---|---|---|---|
| Original single request | about 33 s | about 33 s | about $0.023 |
| 8-part parallel (overview at medium) | 27.5 s | 27.5 s | $0.061 |
| **9-part parallel, all low (current)** | **4.1 s** | **12.3 s** | **$0.052** |
| From cache | instant | **0.1 s** | $0 |

**Further speed options, not done yet:** at most 4 points per topic and shorter wording; Gemini Flash-Lite for the 7 topic parts (faster and cheaper, slightly less thorough). Changing the network protocol (REST vs gRPC or WebSockets) would not help: the time is the model writing, not the network.

---

## 7. Privacy and security

- **Quick check:** nothing leaves the device.
- **AI review:** the text goes to our server and to Gemini on Vertex AI, and **we don't keep the text.** Only the locked cache, metrics without text, usage counts, and saved agreements (only when the user chooses Save) are stored.
- **Wording on the site:** "ClearTerms doesn't keep your text. Reviews are kept for 30 days, locked with a key made from the agreement itself." This must stay true.
- **No keys anywhere:** Google Cloud access uses Workload Identity Federation from Vercel. Never put API keys in chat, the page or the repo, and never print `.env` values (listing the names is fine).
- **Firestore rules:**
  - users read and write only their own `users/{uid}` and `users/{uid}/agreements/*`
  - `usage` is readable by its owner and written only by the server
  - `plans`, `spend`, `reviewCache` and `reviewMetrics` are server-only
- **Account deletion** removes the user's agreements, usage, plan and their Firebase account.
- **Requests:** POST requests are checked against allowed origins; link fetches block private addresses; agreement text is treated as untrusted (the AI is told never to follow instructions inside it).
- **Page safety:** AI text is always escaped before it is shown. The small formatting the page adds (paragraphs, lists, highlights) is built from escaped text.

---

## 8. Languages (i18n)

- `t('English text')` looks the string up in `i18n/{code}.json`. Static text in the HTML is translated by walking the page (`translateTree`).
- **`i18n/es.json` is the master list of keys.** It's one line of JSON; the other files use 1-space indentation.
- **`tests/check-i18n.js` checks every language file:**
  - every key is present
  - placeholders like `{n}` are kept
  - no dashes used as punctuation (em dash, en dash, `--`): a house style rule across the site and the AI's writing
  - each language is in its own script
  - Traditional Chinese uses no Simplified characters
  - brand names (ClearTerms, Google, Gemini) are kept
- New strings are added to all 17 files in one batch, then checked. About 940 keys exist.
- **Native-speaker review is still needed.** Flagged items include:
  - agency names in the Indian languages and Urdu
  - some French, Russian and Haitian Creole terms
  - the "+{n} more" word order
  - Urdu uses ← arrows (consistent across the file)

---

## 9. Data model (Firestore, project `clear-terms-512318`)

| Collection | Contents | Who writes |
|---|---|---|
| `users/{uid}` | profile (display name, preferred provider) | the user |
| `users/{uid}/agreements/{id}` | name, text, review (including chat, extra parts), source, timestamps | the user |
| `usage/{uid}_{YYYY-MM}_{kind}` | monthly plan counts (`analyze`, `chat`) | server |
| `usage/{...}_{day}` | older daily counts, and the daily site total | server |
| `plans/{uid}` | `{ plan, status, currentPeriodEnd }` | server only |
| `spend/{YYYY-MM}` | `spentUsd`, `reservedUsd`, `requests` | server only |
| `reviewCache/{id}` | encrypted review, `expiresAt` (TTL) | server only |
| `reviewMetrics/{auto}` | timings, tokens, cost, `expiresAt` (TTL, 90 days) | server only |

---

## 10. Settings (Vercel Production)

Full table in `DEPLOY.md`. The main ones:
- `AI_PROVIDER=vertex`
- `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT_EMAIL`
- `FIREBASE_PROJECT_ID=clear-terms-512318`, `FIREBASE_WEB_API_KEY`, `FIREBASE_APP_ID`
- `QUOTA_SALT` (also the cache secret)
- `AI_MONTHLY_BUDGET_USD=10`
- `AI_LIMIT_TOTAL=off`
- `PLANS_ENABLED=true`
- optional: `PLAN_OVERRIDES`, `REVIEW_CACHE`, `REVIEW_CACHE_DAYS`, `REVIEW_CACHE_SECRET`

A settings change needs a redeploy.

The **thinking levels are fixed in code on purpose** (no setting): full review medium; parallel parts, quick look, questions and drafts low.

---

## 11. How we work (team rules)

1. **No paid services without the owner's approval.** Use free or open-source options; ask before any paid API, service, plan upgrade or domain.
2. **Budget locked at $10/month** (both the Google Cloud budget and `AI_MONTHLY_BUDGET_USD`). Don't change it without confirmation.
3. **Google Cloud work only in project `clear-terms-512318`.** An old project, `clear-terms-1e28e`, is being retired; don't use it.
4. **No local setup.**
   - Work targets the live site.
   - Test with `npm test`. Settings go to Vercel Production.
   - After merging, check the live site (it deploys in about 20 to 40 seconds).
   - Don't make manual AI (Vertex) calls outside the website.
5. **Commit, push and merge only when the owner explicitly asks.**
   - Work happens on `dev-v2`, then a pull request into `main`, then a merge.
   - Commits use the Gmail address linked to the Vercel account, because Vercel blocks deploys from unknown authors.
6. **Never commit `test-agreements/`** (copyrighted sample agreements).
7. **Privacy:** never put personal details (emails and the like) into outside services, settings or code. Test plans use account ids.
8. **Production grade and commercial thinking:** accessible (keyboard, screen readers, reduce motion, contrast), translated, tested, safe by default.
9. **Tests never spend money:** every AI test uses a stand-in AI server on the local machine.
10. **Plain, calm wording,** no dashes used as punctuation, and no legal advice.

---

## 12. History (pull requests)

| PR | What |
|---|---|
| earlier | Prototype; 18 languages; streamed reviews; Vertex AI with keyless access; the $10 monthly hard stop |
| #15 | High-contrast redesign; calmer results (verdict level, "normal vs unusual", how to avoid, in your favor, scenarios) |
| #16 | Results dashboard: topic tiles plus the detail drawer and bottom sheet |
| #17 | Subscription plans: server-side limits, plans section, upgrade prompts (switched on afterwards) |
| #18 | Locked review cache; timing records; medium thinking, shorter answers, quick first look |
| #19 | Parallel review (topics plus overview) for agreements up to 15 pages |
| #20 | "All points" stacked columns (no gaps) |
| #21 | How to cancel, "ask them to change it", where to get help, ready-to-send messages |
| #22 | Send from the user's own Gmail, "Email me this review", Google Calendar links |
| #23 | Overview split into verdict and details parts, all low thinking (verdict in about 4 s) |
| #24 | Ask: direct, short answers; "Saved in your Library" |
| #25 | Ask: streamed answers, low thinking, contract-reviewer style |
| #26 | Agreement text in the drawer instead of a tab; "View full agreement" |

---

## 13. Open items and roadmap

**Before charging customers:**
- Choose a payment provider: Paddle or Lemon Squeezy (they handle sales tax as merchant of record), or Stripe. The owner said not now.
- Then build checkout, a billing page, renewals and cancellation, plus a server-side saved-agreement limit.
- Vercel Pro ($20/month): the Hobby plan doesn't allow commercial use. Needs approval.
- Terms of Service and Privacy Policy, reviewed by a lawyer.
- Clear auto-renewal terms with an easy cancel button (state auto-renewal laws, FTC rules).
- A custom domain (paid; needs approval). It's also needed for professional email.
- **Google OAuth verification** for the Gmail send permission: privacy policy, terms, a screen recording, and domain proof.
- Decide whether to remove the "use your own API key" option, so all AI use goes through plans.

**Product:**
- Plus and Pro features, built with Genkit: compare versions, deadline reminders, ask across library, legal checks, deeper review, PDF report.
- Speed: Flash-Lite for topic parts, shorter answers.
- Allow longer documents for Plus and Pro (the 200,000-character cap).
- Native-speaker review of all translations.

**Clean-up waiting for approval:**
- Remove the old `FIREBASE_SERVICE_ACCOUNT` and `GEMINI_API_KEY` from Vercel.
- Revoke the old key in project `clear-terms-1e28e`, then delete that project.

**Operations:**
- Vercel Hobby keeps runtime logs about 30 minutes and request logs 12 hours. Longer function history needs Pro.
- For history, use Firestore `reviewMetrics` and `spend/{month}` instead.

---

## 14. Useful commands

```bash
npm test                                   # all tests (stand-in AI, free)
node tests/check-i18n.js hi                # check one language file
npx -y vercel@68.0.0 env ls production     # list Vercel settings (names only)
npx -y vercel@68.0.0 logs -e production --since 30m   # recent runtime logs (Hobby: ~30 min)
gcloud firestore fields ttls list --project=clear-terms-512318   # TTL policies (reviewCache, reviewMetrics)
```

Reading the latest timing records needs a Google Cloud access token: run a Firestore `runQuery` on `reviewMetrics`, ordered by `at`, descending.

---

## 15. Glossary

| Term | Meaning |
|---|---|
| Quick check | The free, on-device rule-based review |
| AI review | The Gemini review on the server, counted against the plan |
| Parallel review | 9 simultaneous AI requests (7 topics, verdict, details), merged into one review |
| Quick look | A small AI request sent with a single review, so the verdict and tiles appear in seconds |
| Quote check | Every AI quote must exist in the agreement text, or the item is not shown |
| Verdict levels | `standard`, `watch`, `careful` |
| Topic statuses | `unusual`, `watch`, `normal`, `not_mentioned` |
| Locked cache | Encrypted 30-day storage of reviews, readable only with the same agreement text |
| Reserve and settle | How the $10 budget is enforced per request |
| `dev-v2` | Working branch; merged into `main` through PRs |
