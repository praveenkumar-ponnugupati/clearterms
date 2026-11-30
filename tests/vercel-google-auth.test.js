// Keyless Google Cloud access on Vercel: the external_account config and the per-request token file.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { setupVercelGoogleAuth } = require('../vercel-google-auth');

test('without the settings nothing changes', () => {
  const env = { FIREBASE_SERVICE_ACCOUNT: 'x' };
  assert.equal(setupVercelGoogleAuth(env), null);
  assert.equal(env.FIREBASE_SERVICE_ACCOUNT, 'x');
  assert.equal(env.GOOGLE_APPLICATION_CREDENTIALS, undefined);
});

test('with the settings, Google libraries are pointed at Vercel tokens and stored keys are ignored', () => {
  const env = { GCP_WORKLOAD_IDENTITY_PROVIDER: 'projects/1/locations/global/workloadIdentityPools/vercel/providers/vercel', GCP_SERVICE_ACCOUNT_EMAIL: 'sa@p.iam.gserviceaccount.com', FIREBASE_SERVICE_ACCOUNT: 'old key' };
  const useToken = setupVercelGoogleAuth(env);
  assert.equal(env.FIREBASE_SERVICE_ACCOUNT, undefined);
  const config = JSON.parse(fs.readFileSync(env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
  assert.equal(config.type, 'external_account');
  assert.equal(config.audience, '//iam.googleapis.com/projects/1/locations/global/workloadIdentityPools/vercel/providers/vercel');
  assert.match(config.service_account_impersonation_url, /serviceAccounts\/sa%40p\.iam\.gserviceaccount\.com:generateAccessToken$/);
  useToken({ 'x-vercel-oidc-token': 'token-a' });
  assert.equal(fs.readFileSync(config.credential_source.file, 'utf8'), 'token-a');
  useToken({ 'x-vercel-oidc-token': 'token-b' });
  assert.equal(fs.readFileSync(config.credential_source.file, 'utf8'), 'token-b');
});
