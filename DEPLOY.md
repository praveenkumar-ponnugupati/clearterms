# Putting ClearTerms online (Vercel + Google Cloud)

The page and the API run on **Vercel** (free Hobby plan, no card). Sign-in, saved agreements and daily
limits stay in the Google Cloud project `clear-terms-1e28e` (Firebase, free Spark plan).

| Piece | Where |
|---|---|
| `index.html`, `llm-adapter.js`, `contract-analysis.js` | Vercel static files (the build copies only these into `public/`) |
| `/api/*`, `/health`, `/config` | One Vercel function, `api/index.js` (same code as `server.js`, via `app.js`) |
| Google sign-in, saved agreements, daily limits | Firebase Authentication + Firestore |

## 1. Service account for the server (once)

The hosted server needs its own limited Google Cloud identity to use Firestore and delete accounts:

```
P=clear-terms-1e28e
gcloud iam service-accounts create clearterms-server --display-name="ClearTerms server (Vercel)" --project $P
for R in roles/datastore.user roles/firebaseauth.admin; do
  gcloud projects add-iam-policy-binding $P --member="serviceAccount:clearterms-server@$P.iam.gserviceaccount.com" --role=$R --condition=None
done
```

## 2. Vercel project

```
npx vercel@65.1.0 login        # sign in with GitHub
npx vercel@65.1.0 link         # create the project, e.g. "clearterms"
```

Add the settings (each command asks for the value; choose Production and Preview):

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | The site's AI key (users can still add their own) |
| `FIREBASE_PROJECT_ID` | `clear-terms-1e28e` |
| `FIREBASE_WEB_API_KEY`, `FIREBASE_APP_ID` | From the Firebase web app config |
| `FIREBASE_SERVICE_ACCOUNT` | Base64 of a key for the service account above |
| `QUOTA_SALT` | Any long random text |
| Optional limits | `ANALYZE_LIMIT_PER_CLIENT`, `CHAT_LIMIT_PER_CLIENT`, `AI_LIMIT_TOTAL`, `REQUIRE_SIGNIN_FOR_SITE_AI` |

```
npx vercel@65.1.0 env add GEMINI_API_KEY
```

The service account key goes straight from Google into Vercel without being saved to a file:

```
gcloud iam service-accounts keys create /dev/stdout --iam-account=clearterms-server@clear-terms-1e28e.iam.gserviceaccount.com | base64 | npx vercel@65.1.0 env add FIREBASE_SERVICE_ACCOUNT production
```

## 3. Deploy

```
npx vercel@65.1.0 deploy --prod
```

Vercel blocks a deploy when the latest commit's author email is not on the Vercel account. This repo
commits with the Gmail address that the Vercel account uses (`git config user.email`).
`vercel.json` sets the framework to none on purpose: otherwise Vercel treats `app.js` as a whole web
server and every page fails with FUNCTION_INVOCATION_FAILED.

Then add the site's domain (for example `clearterms.vercel.app`) to **Firebase console > Authentication >
Settings > Authorized domains**, or Google sign-in will be refused there.

The site's address is allowed to call the API automatically (Vercel provides it). Add other domains with
`ALLOWED_ORIGINS`.

## Before sharing the link

- **Gemini free tier:** Google may use what is sent to improve its models. Tell friends to use sample or
  public agreements, not their real personal contracts, while the site uses the free key.
- **Your key's budget:** the daily limits above cap how much of your key the public can use.
- **Copyright:** `test-agreements/` is never uploaded (`.vercelignore`).
