# Setting up sign-in (Google Cloud + Firebase)

ClearTerms uses **Firebase Authentication** for Google sign-in and **Firestore** to save agreements. Both run in the Google Cloud project `clear-terms-1e28e` on the free Spark plan. The project has no billing account, so nothing here can charge you.

## Already done (from the command line)

- APIs turned on: Firebase, Firestore, Identity Toolkit, Firebase Rules
- Firestore database `(default)` created in `nam5` (United States)
- Security rules from [`firestore.rules`](firestore.rules) published and tested (15 checks)

To publish changed rules later, ask Claude, or paste the file into **Firebase console > Firestore Database > Rules** and select **Publish**.

## Steps that need the browser (about 5 minutes)

1. **Add Firebase to the project.** Go to https://console.firebase.google.com, select **Create a Firebase project**, then **Add Firebase to Google Cloud project** (wording may vary), and pick `clear-terms-1e28e`. Accept the terms. Google Analytics is not needed; turn it off. Keep the **Spark (free)** plan.
2. **Turn on Google sign-in.** **Build > Authentication > Get started > Sign-in method > Google > Enable**. Choose your support email and select **Save**. This creates the Google sign-in client for you.
3. **Check authorized domains.** **Authentication > Settings > Authorized domains** should list `localhost`. Add your real site address when you host it.
4. **Register the web app.** **Project settings > General > Your apps > Web (`</>`)**, name it `ClearTerms`, and skip Firebase Hosting. Done: the web app `ClearTerms` is registered; its public values are below.
5. **Give the local server access to Firestore** (for per-account limits and account deletion):
   ```
   gcloud auth application-default login
   gcloud auth application-default set-quota-project clear-terms-1e28e
   ```

## Add the settings to ClearTerms

Add these lines to `.env` (it is ignored by git):

```
FIREBASE_PROJECT_ID=clear-terms-1e28e
FIREBASE_WEB_API_KEY=AIzaSyC1DkJV98whrK_Djmyy_1NU5oDSaH4FyQY
FIREBASE_APP_ID=1:216342723422:web:d9f4ac58fb8c03083d2dcf
```

The Firebase web config is meant to be public. Firestore rules protect the data, not the key. Restart with `npm start`. The server should print `Sign-in: on (Firebase). Daily limits are kept in Firestore.`

## Going public

See [DEPLOY.md](DEPLOY.md). Spark plan limits per day: 50,000 Firestore reads, 20,000 writes and 20,000 deletes, plus 1 GiB stored. That is plenty for a class demo.

## What is stored where

| Data | Where | Who can read it |
|---|---|---|
| Name and email from Google | Firebase Authentication | Only that user (and the project owner in the console) |
| Profile and saved agreements | Firestore `users/{uid}` and `users/{uid}/agreements` | Only that user, enforced by `firestore.rules` |
| Daily AI usage counts | Firestore `usage` | That user can read; only the server can change |
| Users' own AI keys | **Not stored**. They stay in the user's browser and are sent per request. | Nobody else |
