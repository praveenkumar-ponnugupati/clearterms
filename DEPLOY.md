# Putting ClearTerms online (Vercel + Google Cloud)

The page and the API run on **Vercel** (project `clearterms`, team `praveenkumar-ponnugupati`). Sign-in, saved
agreements, daily limits and the AI (Vertex AI) run in the Google Cloud project `clear-terms-512318`
(see [GOOGLE_CLOUD_SETUP.md](GOOGLE_CLOUD_SETUP.md)).

| Piece | Where |
|---|---|
| `index.html`, `llm-adapter.js`, `contract-analysis.js` | Vercel static files (the build copies only these into `public/`) |
| `/api/*`, `/health`, `/config` | One Vercel function, `api/index.js` (same code as `server.js`, via `app.js`) |
| Google sign-in, saved agreements, daily limits | Firebase Authentication + Firestore |
| The site's AI | Gemini 3.8 Flash on Vertex AI |

Code reaches the live site by merging into `main`. **Settings do not:** they are Vercel environment variables
and must be changed in Vercel.

## 1. Keyless Google Cloud access (Workload Identity Federation)

No service account key exists. Each Vercel request carries a short-lived OIDC token for this project; Google
Cloud trusts tokens for **production only** and swaps them for the `clearterms-server` account's access
(see [`vercel-google-auth.js`](vercel-google-auth.js)). Set up once:

```
P=clear-terms-512318; N=722676465295; TEAM=praveenkumar-ponnugupati
SUB="owner:$TEAM:project:clearterms:environment:production"
gcloud iam workload-identity-pools create vercel --project $P --location global --display-name Vercel
gcloud iam workload-identity-pools providers create-oidc vercel --project $P --location global \
  --workload-identity-pool vercel --issuer-uri "https://oidc.vercel.com/$TEAM" \
  --allowed-audiences "https://vercel.com/$TEAM" --attribute-mapping "google.subject=assertion.sub" \
  --attribute-condition "assertion.sub == '$SUB'"
gcloud iam service-accounts add-iam-policy-binding clearterms-server@$P.iam.gserviceaccount.com --project $P \
  --role roles/iam.workloadIdentityUser \
  --member "principal://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/vercel/subject/$SUB"
```

Vercel's OIDC setting (Project > Settings > Security > Secure backend access with OIDC federation) must stay
on, with the **Team** issuer.

## 2. Vercel settings (Production)

| Name | Value |
|---|---|
| `AI_PROVIDER` | `vertex` |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | `projects/722676465295/locations/global/workloadIdentityPools/vercel/providers/vercel` |
| `GCP_SERVICE_ACCOUNT_EMAIL` | `clearterms-server@clear-terms-512318.iam.gserviceaccount.com` |
| `FIREBASE_PROJECT_ID` | `clear-terms-512318` |
| `FIREBASE_WEB_API_KEY`, `FIREBASE_APP_ID` | From the Firebase web app "ClearTerms web" |
| `QUOTA_SALT` | Any long random text |
| `AI_MONTHLY_BUDGET_USD` | `10` (hard stop: the AI pauses before the month's Vertex AI spending would pass $10) |
| `AI_LIMIT_TOTAL` | `off` (no daily count across everyone; the monthly budget is the stop) |
| `PLANS_ENABLED` | `true` turns on subscription plans (plans.js): the site's AI then needs a Google account, and each account gets its plan's monthly allowance and page limit instead of the daily per-person limit. Leave unset to keep the daily limits. |
| `PLAN_OVERRIDES` | Optional, for testing: `<account id>:<plan>` pairs, comma separated (e.g. `abc123:pro`). Account ids only, never email addresses. |
| `REVIEW_CACHE`, `REVIEW_CACHE_DAYS`, `REVIEW_CACHE_SECRET` | Optional. The locked review cache (review-cache.js) is on by default: a repeat of the same review is answered without the AI, for 30 days. `REVIEW_CACHE=off` turns it off. The secret defaults to `QUOTA_SALT`; changing it empties the cache. Firestore deletes expired entries through a TTL policy: `gcloud firestore fields ttls update expiresAt --collection-group=reviewCache --enable-ttl --project=clear-terms-512318` (already set). |
| Metrics | Each request's timings and token counts (no text, no account) go to the log as `[metrics]` and to Firestore `reviewMetrics`, deleted after 90 days by a TTL policy on `expiresAt` (already set). |
| Optional | `ANALYZE_LIMIT_PER_CLIENT`, `CHAT_LIMIT_PER_CLIENT`, `VERTEX_LOCATION`, `REQUIRE_SIGNIN_FOR_SITE_AI` |

```
npx vercel@68.0.0 env add AI_PROVIDER production
```

When `GCP_WORKLOAD_IDENTITY_PROVIDER` is set, any stored `FIREBASE_SERVICE_ACCOUNT` is ignored.

## 3. Deploy

Merging into `main` deploys. Settings changes need a new deployment: `npx vercel@68.0.0 deploy --prod`
or redeploy the latest deployment in the Vercel dashboard.

Vercel blocks a deploy when the latest commit's author email is not on the Vercel account. This repo
commits with the Gmail address that the Vercel account uses (`git config user.email`).
`vercel.json` sets the framework to none on purpose: otherwise Vercel treats `app.js` as a whole web
server and every page fails with FUNCTION_INVOCATION_FAILED.

The site's address is allowed to call the API automatically (Vercel provides it). Add other domains with
`ALLOWED_ORIGINS`, and add them to Firebase's authorized sign-in domains.

## Checks after a deploy

- `https://clearterms-brown.vercel.app/health` shows `"provider":"vertex"`.
- A sample review shows its first point within about 15 seconds.
- Sign-in with Google works, and the Vercel function logs show no `Google Cloud credentials` errors.

**Copyright:** `test-agreements/` is never uploaded (`.vercelignore`).
