// Sign-in support through Supabase Auth (Google sign-in is configured in the Supabase dashboard).
// The browser signs in with the publishable key and sends its access token as "Authorization: Bearer ...".
// This module checks that token, and uses the secret key (server only) for per-account AI limits
// and account deletion. Without SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY, sign-in is simply off.
const { createClient } = require('@supabase/supabase-js');

const fail = (status, error) => Object.assign(new Error(error), { status });
const SERVER_OPTIONS = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function createAuth(env = process.env) {
  const url = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY || '';
  const secretKey = env.SUPABASE_SECRET_KEY || '';
  if (!url || !publishableKey) {
    return {
      enabled: false,
      publicConfig: () => ({ authEnabled: false }),
      userFromRequest: async () => null,
      quotaStore: null,
      deleteUser: async () => { throw fail(503, 'Accounts are not set up on this server.'); }
    };
  }

  const publicClient = createClient(url, publishableKey, SERVER_OPTIONS);
  const admin = secretKey ? createClient(url, secretKey, SERVER_OPTIONS) : null;

  // Returns { id, email } for a valid token, null when no token was sent, and throws 401 for a bad one.
  // getClaims verifies the signature against the project's published signing keys (JWKS),
  // or asks Supabase Auth directly for projects that still use a shared secret.
  async function userFromRequest(headers) {
    const match = /^Bearer\s+(\S+)$/i.exec(headers.authorization || '');
    if (!match) return null;
    let result;
    try { result = await publicClient.auth.getClaims(match[1]); }
    catch { throw fail(401, 'Your sign-in could not be checked. Please sign in again.'); }
    const claims = result && result.data && result.data.claims;
    if (result.error || !claims || claims.role !== 'authenticated' || !claims.sub) {
      throw fail(401, 'Your sign-in is no longer valid. Please sign in again.');
    }
    return { id: claims.sub, email: claims.email || null };
  }

  // Daily limits stored in the database (see take_ai_quota in supabase/schema.sql).
  const quotaStore = admin && {
    async take(userId, kind, source, limit) {
      const { data, error } = await admin.rpc('take_ai_quota', { p_user: userId, p_kind: kind, p_source: source, p_limit: limit });
      if (error) throw new Error(`take_ai_quota failed: ${error.message}`);
      return data === true;
    }
  };

  // Deleting the auth user also deletes their profile, agreements and usage (ON DELETE CASCADE).
  async function deleteUser(userId) {
    if (!admin) throw fail(503, 'Account deletion is not set up on this server (missing SUPABASE_SECRET_KEY).');
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      console.error(`Account deletion failed: ${error.message}`);
      throw fail(502, 'Could not delete the account. Please try again.');
    }
  }

  return {
    enabled: true,
    // Safe to send to the browser: the publishable key is meant to be public (RLS protects the data).
    publicConfig: () => ({ authEnabled: true, supabaseUrl: url, supabasePublishableKey: publishableKey, accountDeletion: Boolean(admin) }),
    userFromRequest,
    quotaStore,
    deleteUser
  };
}

module.exports = { createAuth };
