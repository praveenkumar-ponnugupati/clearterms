// Sign-in support through Firebase Authentication (Google sign-in) and Firestore, on Google Cloud.
// The browser signs in with the Firebase web config (safe to share) and sends its ID token as
// "Authorization: Bearer ...". This module checks that token, and with server credentials
// (Application Default Credentials or a service account) keeps per-account AI limits in Firestore
// and deletes accounts. Without FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY, sign-in is simply off.
// Setup: GOOGLE_CLOUD_SETUP.md. Data rules: firestore.rules.
const { createHash } = require('node:crypto');
const { initializeApp, applicationDefault, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');

const fail = (status, error) => Object.assign(new Error(error), { status });

function parseServiceAccount(value) {
  const text = value.trim().startsWith('{') ? value : Buffer.from(value, 'base64').toString('utf8');
  try { return JSON.parse(text); }
  catch { throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON.'); }
}

function createAuth(env = process.env) {
  const projectId = env.FIREBASE_PROJECT_ID || '';
  const webApiKey = env.FIREBASE_WEB_API_KEY || '';
  if (!projectId || !webApiKey) {
    return {
      enabled: false,
      publicConfig: () => ({ authEnabled: false }),
      userFromRequest: async () => null,
      quotaStore: null,
      deleteUser: async () => { throw fail(503, 'Accounts are not set up on this server.'); },
      checkServerAccess: async () => false
    };
  }

  // Hosted: the service account key comes from FIREBASE_SERVICE_ACCOUNT (JSON, or base64 of the JSON).
  // Locally: Application Default Credentials (gcloud auth application-default login).
  const credential = env.FIREBASE_SERVICE_ACCOUNT ? cert(parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT)) : applicationDefault();
  const app = initializeApp({ projectId, credential }, `clearterms-${projectId}`);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const webConfig = { apiKey: webApiKey, authDomain: env.FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`, projectId };
  if (env.FIREBASE_APP_ID) webConfig.appId = env.FIREBASE_APP_ID;

  // Server credentials are needed only for limits in Firestore and account deletion.
  // Checked once; without them, limits are counted in memory and deletion is unavailable.
  let serverAccess = null;
  function checkServerAccess() {
    serverAccess ??= credential.getAccessToken().then(() => true, () => false);
    return serverAccess;
  }

  // Returns { id, email } for a valid token, null when no token was sent, and throws 401 for a bad one.
  // verifyIdToken checks the signature against Google's published keys, the project, and expiry.
  async function userFromRequest(headers) {
    const match = /^Bearer\s+(\S+)$/i.exec(headers.authorization || '');
    if (!match) return null;
    let claims;
    try { claims = await auth.verifyIdToken(match[1]); }
    catch { throw fail(401, 'Your sign-in is no longer valid. Please sign in again.'); }
    if (!claims || !claims.uid) throw fail(401, 'Your sign-in is no longer valid. Please sign in again.');
    return { id: claims.uid, email: claims.email || null };
  }

  // Daily limits in Firestore, one document per person, day, kind and source, plus one for the site-wide
  // total. Only the server changes them (firestore.rules lets users read their own counts, never write).
  // Guests are stored by a salted hash of their address, never the address itself.
  // Each count runs in a transaction, so two requests at once cannot both slip past the limit.
  const salt = env.QUOTA_SALT || projectId;
  async function count(docId, fields, limit) {
    if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
    if (limit < 1) return false;
    const day = new Date().toISOString().slice(0, 10);
    const ref = db.collection('usage').doc(`${docId}_${day}`);
    return db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const used = snap.exists ? snap.get('count') : 0;
      if (used >= limit) return false;
      tx.set(ref, { ...fields, day, count: used + 1 });
      return true;
    });
  }
  const quotaStore = {
    take(subject, kind, source, limit) {
      if (subject.uid) return count(`${subject.uid}_${kind}_${source}`, { uid: subject.uid, kind, source }, limit);
      const guest = createHash('sha256').update(`${salt}:${subject.guest}`).digest('hex').slice(0, 32);
      return count(`guest-${guest}_${kind}_${source}`, { uid: null, kind, source }, limit);
    },
    takeTotal(limit) {
      return count('site-total', { uid: null, kind: 'total', source: 'server' }, limit);
    },
    // Plans (see plans.js): the stored plan record for an account (plans/{uid}), or null.
    async getPlan(uid) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      const snap = await db.collection('plans').doc(uid).get();
      return snap.exists ? snap.data() : null;
    },
    // Monthly plan allowances: one document per account, month and kind (usage/{uid}_{YYYY-MM}_{kind}).
    // Counted in a transaction like the daily limits. Returns { ok, used } with the count after this request.
    async takeMonthly(uid, kind, month, limit) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      const ref = db.collection('usage').doc(`${uid}_${month}_${kind}`);
      return db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const used = snap.exists ? snap.get('count') || 0 : 0;
        if (used >= limit) return { ok: false, used };
        tx.set(ref, { uid, kind, month, source: 'plan', count: used + 1 });
        return { ok: true, used: used + 1 };
      });
    },
    // Gives back a counted request that never reached the AI (for example, the monthly budget stop).
    async refundMonthly(uid, kind, month) {
      const ref = db.collection('usage').doc(`${uid}_${month}_${kind}`);
      await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (snap.exists) tx.set(ref, { count: Math.max(0, (snap.get('count') || 0) - 1) }, { merge: true });
      });
    },
    async monthlyUsage(uid, month) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      const [a, c] = await Promise.all(['analyze', 'chat'].map(kind => db.collection('usage').doc(`${uid}_${month}_${kind}`).get()));
      return { analyze: a.exists ? a.get('count') || 0 : 0, chat: c.exists ? c.get('count') || 0 : 0 };
    },
    // Timings and token counts per request (see ai-service.js): no agreement text and no account. Deleted after
    // 90 days by a Firestore TTL policy on expiresAt.
    async recordMetric(m) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      await db.collection('reviewMetrics').add({ ...m, at: new Date(), expiresAt: new Date(Date.now() + 90 * 86_400_000) });
    },
    // Locked review cache (see review-cache.js): encrypted reviews by id, never the agreement text.
    async cacheGet(id) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      const snap = await db.collection('reviewCache').doc(id).get();
      return snap.exists ? snap.data() : null;
    },
    async cacheSet(id, doc) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      await db.collection('reviewCache').doc(id).set(doc);
    },
    // Monthly AI spending (spend/{YYYY-MM}), for the hard stop at the monthly budget (see ai-service.js).
    // reserve: sets aside the most a request can cost; false when that could pass the budget.
    // settle: swaps the reservation for the request's actual cost. Server only; users cannot read it.
    async reserve(month, usd, budget) {
      if (!(await checkServerAccess())) throw new Error('No server credentials for Firestore');
      const ref = db.collection('spend').doc(month);
      return db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const spent = snap.exists ? snap.get('spentUsd') || 0 : 0, reserved = snap.exists ? snap.get('reservedUsd') || 0 : 0;
        if (spent + reserved + usd > budget) return false;
        tx.set(ref, { month, spentUsd: spent, reservedUsd: reserved + usd, budgetUsd: budget }, { merge: true });
        return true;
      });
    },
    async settle(month, reservedUsd, actualUsd) {
      const ref = db.collection('spend').doc(month);
      await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const spent = snap.exists ? snap.get('spentUsd') || 0 : 0, reserved = snap.exists ? snap.get('reservedUsd') || 0 : 0;
        tx.set(ref, { spentUsd: spent + actualUsd, reservedUsd: Math.max(0, reserved - reservedUsd), requests: (snap.exists ? snap.get('requests') || 0 : 0) + 1, updatedAt: new Date() }, { merge: true });
      });
    }
  };

  // Deletes the user's saved data first, then the sign-in account itself.
  async function deleteUser(userId) {
    if (!(await checkServerAccess())) throw fail(503, 'Account deletion is not set up on this server (no Google Cloud credentials).');
    try {
      await db.recursiveDelete(db.collection('users').doc(userId));
      await db.collection('plans').doc(userId).delete();
      const usage = await db.collection('usage').where('uid', '==', userId).get();
      const writer = db.bulkWriter();
      usage.forEach(doc => writer.delete(doc.ref));
      await writer.close();
      await auth.deleteUser(userId);
    } catch (error) {
      if (error.code === 'auth/user-not-found') return;
      console.error(`Account deletion failed: ${error.message}`);
      throw fail(502, 'Could not delete the account. Please try again.');
    }
  }

  return {
    enabled: true,
    // Safe to send to the browser: the Firebase web config is meant to be public (firestore.rules protects the data).
    publicConfig: async () => ({ authEnabled: true, firebase: webConfig, accountDeletion: await checkServerAccess() }),
    userFromRequest,
    quotaStore,
    deleteUser,
    checkServerAccess
  };
}

module.exports = { createAuth, parseServiceAccount };
