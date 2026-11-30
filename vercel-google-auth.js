// Keyless Google Cloud access for ClearTerms on Vercel (Workload Identity Federation).
// Vercel gives every request a short-lived OIDC token (the x-vercel-oidc-token header) that says
// "this is project clearterms, production". Google Cloud is set up to trust those tokens and swap
// them for an access token of the clearterms-server service account. No key is stored anywhere.
//
// Google's client libraries (Firestore, Firebase Auth admin, and google-token.js for Vertex AI)
// pick this up through Application Default Credentials: GOOGLE_APPLICATION_CREDENTIALS points to
// a small "external_account" config whose token comes from a file, which is refreshed from each request.
//
// Turned on when GCP_WORKLOAD_IDENTITY_PROVIDER and GCP_SERVICE_ACCOUNT_EMAIL are set:
//   GCP_WORKLOAD_IDENTITY_PROVIDER = projects/<number>/locations/global/workloadIdentityPools/<pool>/providers/<provider>
//   GCP_SERVICE_ACCOUNT_EMAIL      = clearterms-server@<project>.iam.gserviceaccount.com
// Setup: DEPLOY.md.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DIR = path.join(os.tmpdir(), 'clearterms-gcp');
const TOKEN_FILE = path.join(DIR, 'vercel-oidc-token');
const CONFIG_FILE = path.join(DIR, 'external-account.json');

function setupVercelGoogleAuth(env = process.env) {
  const provider = env.GCP_WORKLOAD_IDENTITY_PROVIDER, account = env.GCP_SERVICE_ACCOUNT_EMAIL;
  if (!provider || !account) return null;
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({
    type: 'external_account',
    audience: `//iam.googleapis.com/${provider}`,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(account)}:generateAccessToken`,
    credential_source: { file: TOKEN_FILE, format: { type: 'text' } }
  }), { mode: 0o600 });
  env.GOOGLE_APPLICATION_CREDENTIALS = CONFIG_FILE;
  // This replaces any stored key, so an old FIREBASE_SERVICE_ACCOUNT can never be used by mistake.
  delete env.FIREBASE_SERVICE_ACCOUNT;

  let current = '';
  // Call at the start of each request: keeps the token file holding a fresh Vercel token.
  return function useRequestToken(headers = {}) {
    const token = String(headers['x-vercel-oidc-token'] || env.VERCEL_OIDC_TOKEN || '');
    if (!token || token === current) return;
    fs.writeFileSync(TOKEN_FILE, token, { mode: 0o600 });
    current = token;
  };
}

module.exports = { setupVercelGoogleAuth };
