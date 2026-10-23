# ClearTerms local prototype

ClearTerms checks agreement text in your browser using phrase matching. It does not use an AI service, API key, or server, and it does not send text anywhere. Saved agreements are kept in this browser on this computer.

## Use on Windows

Open `index.html` in a browser. Paste agreement text or load files (PDF, DOCX, TXT, RTF, saved web pages as HTML, or photos as JPG, PNG, WEBP or HEIC), then select **Analyze agreement**. Files are read on this computer; scanned pages and photos are read with OCR, so check the extracted text against the original. Older `.doc` files must be saved as DOCX or PDF first. Use **Save agreement** to store a copy in this browser. The review is a quick aid and can miss important terms; compare the results with the full agreement.
## AI review

When the page is opened from the ClearTerms server (http://localhost:3210) and an API key is set, a **Use AI review** checkbox appears. It is off until the user ticks it. With it ticked, **Analyze agreement** sends the text to the AI service for a plain-English review, and an **Ask about this agreement** box answers questions from the text. If the AI is not set up, the daily limit is reached, or the AI fails, the page falls back to the basic phrase scan and says so. Opening `index.html` directly as a file always uses the basic scan.

- `llm-adapter.js`: one adapter for any AI service that uses the OpenAI Chat Completions format (Gemini, OpenAI, Ollama, OpenRouter). Each service is a preset: address, model and key.
- `contract-analysis.js`: the instructions, the JSON format for each clause, and a check that every quoted clause really appears in the agreement (made-up quotes are dropped).
- `ai-service.js`: the request handling shared by the server (and later hosted functions): which key to use, daily limits, retries and error messages.
- `url-fetch.js`: `/api/fetch-url` for the page's **From a link** tab. It downloads a public web page, PDF or Word file (up to 4 MB) and blocks private and internal addresses.
- `app.js`: the API (`/api/analyze`, `/api/chat`, `/api/fetch-url`, `/api/me`, `/api/account`, `/health`, `/config`), shared by both ways of running it. `/api/analyze` and `/api/chat` accept an optional `language` (`en` or `es`); the review and answers are written in it, while quotes stay exactly as in the agreement:
  - `server.js`: local server, `npm start`
  - `api/index.js` + `vercel.json`: the public site on Vercel (see [DEPLOY.md](DEPLOY.md))

### Using your own API key (multiple users)

Each request can bring its own key, so every user can use their own AI account:

| Header | Meaning |
|---|---|
| `X-AI-Provider` | `gemini`, `openai` or `openrouter` (`ollama` only when `ALLOW_LOCAL_MODELS=true` on your own computer) |
| `X-AI-Key` | The user's API key. Used for that one request, never stored, and removed from any logged error text. |
| `X-AI-Model` | Optional model name; defaults to the provider's preset |

In the page, **AI settings** (top right) lets a user pick the service and paste their key. The key stays in their browser (only for this session unless they tick "Remember my key") and is sent with these headers. If the free AI review is used up, needs sign-in, or a key is rejected, the page says so and offers the next step (sign in, add a key, or check the key).

Without these headers the server uses the site's own key from `.env` (if set), with strict daily limits. Requests with a user's key only have a generous anti-abuse limit, since users pay their own provider. The service address always comes from the built-in preset, so the server cannot be used to send requests to other hosts. `GET /health` lists the providers the server accepts.

### Accounts and sign-in (Google Cloud / Firebase)

Optional Google sign-in through Firebase Authentication, with saved data in Firestore (both free on the Spark plan, no billing account). Follow [GOOGLE_CLOUD_SETUP.md](GOOGLE_CLOUD_SETUP.md), then run `npm install` and `npm start`.

- The page shows **Sign in with Google** when sign-in is set up. The account menu shows today's free AI use, **Sign out** and **Delete account**. Sign-in uses a Google pop-up (or a redirect if pop-ups are blocked; the agreement being worked on is kept). The Firebase browser library (12.19.0, compat build) loads from Google's CDN, so it also works when the page is hosted as static files on Vercel.
- `auth.js` checks the user's Firebase ID token on every API request. Guests can still use the app.
- `firestore.rules` lets each user reach only their own profile (`users/{uid}`) and saved agreements (`users/{uid}/agreements`); daily AI counts (`usage`) are written only by the server.
- Signed-in users get daily AI limits per account (stored in Firestore) instead of per network address.
- `GET /config` gives the page the public Firebase web config, `GET /api/me` returns the signed-in user, and `DELETE /api/account` deletes the account and all its data.
- Set `REQUIRE_SIGNIN_FOR_SITE_AI=true` to let only signed-in users use the site's own AI key.

Note: a ChatGPT, Claude or Gemini app subscription is not an API key. API keys come from each provider's developer site.

Setup (needs Node.js 22 or newer):

1. Get a free Gemini key at https://aistudio.google.com/apikey (no billing needed).
2. Copy `.env.example` to `.env` and put the key after `GEMINI_API_KEY=`. `.env` is ignored by git.
3. Check the connection: `node --env-file=.env try-ai.js --models`
4. Start the server: `node --env-file-if-exists=.env server.js`, then open http://localhost:3210

On Gemini's free tier, Google may use the text you send to improve its models, so only send public or made-up agreements while testing.
