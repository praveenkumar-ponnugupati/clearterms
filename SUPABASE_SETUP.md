# Setting up sign-in (Supabase + Google)

About 15 minutes, all free. You need a Google account and a GitHub account.

## 1. Create the Supabase project

1. Go to https://supabase.com and sign in with GitHub.
2. **New project**: name it `clearterms`, choose a region close to your users, and save the database password somewhere safe (you will rarely need it).
3. When the project is ready, open **SQL Editor > New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and select **Run**. It should finish without errors. Running it again later is safe.
4. Open **Project Settings > API Keys** and note:
   - the **Project URL** (`https://<project-id>.supabase.co`)
   - the **publishable key** (`sb_publishable_...`), safe to use in the browser
   - a **secret key** (`sb_secret_...`), server only. Never put it in the page, a screenshot, or a chat.

Free projects pause after about a week without activity. Resume them from the dashboard with one click.

## 2. Create the Google sign-in client

1. Go to https://console.cloud.google.com and create a project named `ClearTerms`.
2. Open **Google Auth Platform**:
   - **Branding**: app name `ClearTerms`, your support email. A logo is optional.
   - **Audience**: choose **External**. While the app is in **Testing**, only the test users you add here (up to 100) can sign in. Add your team's Google accounts.
   - **Data Access**: add the `openid` scope (email and profile are included). Do not add other scopes.
3. **Clients > Create client**, type **Web application**:
   - **Authorized JavaScript origins**: `http://localhost:3210` (add your real site address later).
   - **Authorized redirect URIs**: the callback URL shown in Supabase under **Authentication > Sign In / Providers > Google** (it looks like `https://<project-id>.supabase.co/auth/v1/callback`).
4. Create it and copy the **Client ID** and **Client secret**.

## 3. Connect Google to Supabase

1. In Supabase, open **Authentication > Sign In / Providers > Google**, turn it on, paste the Client ID and Client secret, and save.
2. Open **Authentication > URL Configuration**:
   - **Site URL**: `http://localhost:3210`
   - **Redirect URLs**: add `http://localhost:3210/**` (and your real site address later).

## 4. Add the keys to ClearTerms

Add these lines to your `.env` file (it is ignored by git):

```
SUPABASE_URL=https://<project-id>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
```

Restart with `npm start`. The server should print `Sign-in: on (Supabase, per-account limits in the database).`

## Going public later

- In Google Auth Platform, switch **Audience** to **In production**. With only the basic scopes, Google usually does not require a security review, but it may ask for a privacy policy link and a verified domain before it shows your app name and logo.
- Add the public site address to the Google client's JavaScript origins and to Supabase's Site URL and Redirect URLs.

## What is stored where

| Data | Where | Who can read it |
|---|---|---|
| Name and email from Google | Supabase Auth + `profiles` | Only that user (and the project owner in the dashboard) |
| Saved agreements and reviews | `agreements` table | Only that user, enforced by Row Level Security |
| Daily AI usage counts | `ai_usage` table | That user can read; only the server can change |
| Users' own AI keys | **Not stored**. They stay in the user's browser and are sent per request. | Nobody else |
