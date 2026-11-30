// Short-lived Google Cloud access tokens for the site's AI on Vertex AI.
// Uses the same Google Cloud credentials as Firebase: FIREBASE_SERVICE_ACCOUNT when hosted (Vercel),
// otherwise Application Default Credentials (locally: gcloud auth application-default login).
// A token lasts about an hour; one is reused until five minutes before it expires. Tokens are never logged.
const { cert, applicationDefault } = require('firebase-admin/app');
const { parseServiceAccount } = require('./auth');

function createGoogleToken(env = process.env) {
  let credential = null, cached = null, pending = null;
  return async function googleToken() {
    if (cached && cached.until > Date.now()) return cached.token;
    pending ??= (async () => {
      credential ??= env.FIREBASE_SERVICE_ACCOUNT ? cert(parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT)) : applicationDefault();
      const t = await credential.getAccessToken();
      cached = { token: t.access_token, until: Date.now() + Math.max(60, (t.expires_in || 3600) - 300) * 1000 };
      return cached.token;
    })().finally(() => { pending = null; });
    return pending;
  };
}

// The Vertex AI address for the OpenAI-compatible Chat Completions API.
// location "global" (the default) lets Google pick the region; a region such as "us-central1" keeps requests there.
function vertexBaseURL(project, location = 'global') {
  const host = location === 'global' ? 'aiplatform.googleapis.com' : `${location}-aiplatform.googleapis.com`;
  return `https://${host}/v1/projects/${encodeURIComponent(project)}/locations/${encodeURIComponent(location)}/endpoints/openapi`;
}

module.exports = { createGoogleToken, vertexBaseURL };
