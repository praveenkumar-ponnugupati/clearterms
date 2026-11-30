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
- A budget only sends emails; it never stops charges. The hard stop is the app's daily cap
  `AI_LIMIT_TOTAL` (15 AI requests a day across all visitors).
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
AI_LIMIT_TOTAL=15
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
| Agreement text sent for review | Sent to Vertex AI for that request only | Not stored by ClearTerms; Google does not train on it |
