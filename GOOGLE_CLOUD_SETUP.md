# Google Cloud setup

Everything ClearTerms uses on Google Cloud lives in **one project: `clear-terms-512318`** ("Clear Terms",
project number `722676465295`). Put new Google Cloud services here too, not in any other project.

| Service | Used for |
|---|---|
| Firebase Authentication | Google sign-in (plain Firebase Auth, not the Identity Platform upgrade) |
| Cloud Firestore (`nam5`, US) | Saved agreements and daily usage counts |
| Vertex AI | The site's AI: Gemini 3.8 Flash (`AI_PROVIDER=vertex`) |
| IAM Workload Identity Federation | Lets the live site on Vercel sign in without a stored key (see [DEPLOY.md](DEPLOY.md)) |

## Billing and budget

The project is on the **Blaze** plan with billing account "My Billing Account". Vertex AI is billed per use.

- Budget **"ClearTerms clear-terms-512318 monthly": $10 a month**, emails at 50%, 90%, 100% and when the
  forecast passes $10. Credits are excluded, so alerts show real usage. Change it only with the owner's OK.
- A Google budget only sends emails, and Google's billing data runs hours behind, so it cannot stop
  charges in time. The hard stop is in ClearTerms: `AI_MONTHLY_BUDGET_USD=10`. Before each AI request the
  most it can cost is set aside in Firestore (`spend/{YYYY-MM}`); when that would pass $10, the AI pauses
  until the next month. Afterwards the actual cost from Vertex AI's token counts is recorded. Sign-in,
  the Library and the quick check keep working. Prices are in `ai-service.js` (`PRICE_SCHEDULE`) or
  `AI_PRICE_INPUT_PER_M` / `AI_PRICE_OUTPUT_PER_M`; update them when Google's prices change.
- The meter counts only the site's AI requests. Anything else in the project (for example Firestore, or
  AI calls made by hand) is covered by the email alerts only.
- Vertex AI request and response logging is **off** (the default). Keep it off so customers' agreements
  are not stored.

## The server's identity

Service account `clearterms-server@clear-terms-512318.iam.gserviceaccount.com`, with only:

| Role | Why |
|---|---|
| `roles/datastore.user` | Firestore (daily limits, account deletion) |
| `roles/firebaseauth.admin` | Deleting a user's account |
| `roles/aiplatform.user` | Calling Gemini on Vertex AI |

The organization blocks downloadable service account keys, so none exist. Locally the server uses your own
login; on Vercel it uses Workload Identity Federation.

## Running locally

```
gcloud auth application-default login
gcloud auth application-default set-quota-project clear-terms-512318
```

`.env` (ignored by git) needs:

```
AI_PROVIDER=vertex
FIREBASE_PROJECT_ID=clear-terms-512318
FIREBASE_WEB_API_KEY=<from the Firebase web app "ClearTerms web" config>
FIREBASE_APP_ID=1:722676465295:web:8acf50741536b7ef6fbafa
AI_MONTHLY_BUDGET_USD=10
AI_LIMIT_TOTAL=off
```

The Firebase web config is meant to be public; Firestore rules protect the data. Start with `npm start`;
it should print `Site AI: Google Vertex AI` and `Sign-in: on (Firebase). Daily limits are kept in Firestore.`

## Security rules

[`firestore.rules`](firestore.rules) is published to the project. To publish a change, ask Claude, or paste
the file into **Firebase console > Firestore Database > Rules** and select **Publish**.

## Authorized sign-in domains

`localhost`, `clearterms-brown.vercel.app`, `clear-terms-512318.firebaseapp.com`, `clear-terms-512318.web.app`.
Add any new site address under **Authentication > Settings > Authorized domains**, or Google sign-in is refused there.

## What is stored where

| Data | Where | Who can read it |
|---|---|---|
| Name and email from Google | Firebase Authentication | Only that user (and the project owner in the console) |
| Profile and saved agreements | Firestore `users/{uid}` and `users/{uid}/agreements` | Only that user, enforced by `firestore.rules` |
| Daily AI usage counts | Firestore `usage` | That user can read; only the server can change |
| Monthly AI spending | Firestore `spend` | Only the server |
| Agreement text sent for review | Sent to Vertex AI for that request only | Not stored by ClearTerms; Google does not train on it |
