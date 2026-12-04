// Locked review cache: the same agreement reviewed again (same text, language, model and instructions)
// gets the saved review instantly, without calling the AI or using up the reader's allowance.
//
// Privacy: the agreement text is never stored. Each review is compressed and encrypted (AES-256-GCM)
// with a key made from the agreement text itself plus a server secret, and stored under an id made the
// same way with a different secret. So a saved review can only be found and read by someone who sends
// exactly the same agreement to the server; the stored data alone reveals nothing. Reviews expire after
// REVIEW_CACHE_DAYS (default 30) days; the Firestore TTL policy on expiresAt deletes them afterwards.
const { createHmac, randomBytes, createCipheriv, createDecipheriv } = require('node:crypto');
const { gzipSync, gunzipSync } = require('node:zlib');

const VERSION = 1;

// Everything that changes the review: the model, the full instructions sent (prompt, language rule and the
// agreement text) and the answer format. A change to any of them makes a new id, so old reviews are not reused.
function cacheMaterial(model, messages, schema) {
  return JSON.stringify([VERSION, model, messages, schema]);
}

function derive(secret, label, material) {
  return createHmac('sha256', `${secret}:${label}`).update(material).digest();
}

function seal(value, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(gzipSync(Buffer.from(JSON.stringify(value)))), cipher.final()]);
  return { iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
}

function open(box, key) {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
  const plain = Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]);
  return JSON.parse(gunzipSync(plain).toString('utf8'));
}

// store: { cacheGet(id) -> Promise<doc|null>, cacheSet(id, doc) } (Firestore, see auth.js). Without one,
// reviews are kept in this process's memory only (at most `memoryMax`), which still helps quick repeats.
// A cache problem never breaks a review: errors are logged and the review goes to the AI as usual.
function createReviewCache({ store = null, secret, ttlDays = 30, enabled = true, memoryMax = 200, now = () => Date.now() } = {}) {
  if (!secret) throw new Error('The review cache needs a secret.');
  const memory = new Map();
  const useStore = Boolean(store && store.cacheGet && store.cacheSet);
  const ttlMs = ttlDays * 86_400_000;

  async function get(material) {
    if (!enabled) return null;
    const id = derive(secret, 'id', material).toString('hex');
    try {
      const doc = useStore ? await store.cacheGet(id) : memory.get(id);
      if (!doc || doc.v !== VERSION) return null;
      // Firestore gives back a Timestamp; other stores may give a Date, a date string or a number.
      const e = doc.expiresAt, expires = e && e.toMillis ? e.toMillis() : e instanceof Date ? e.getTime() : typeof e === 'string' ? Date.parse(e) : Number(e);
      if (!(expires > now())) return null;
      return open(doc, derive(secret, 'key', material));
    } catch (err) {
      console.error(`Review cache could not be read: ${err.message}`);
      return null;
    }
  }

  async function set(material, review) {
    if (!enabled) return;
    const id = derive(secret, 'id', material).toString('hex');
    try {
      const doc = { v: VERSION, ...seal(review, derive(secret, 'key', material)), createdAt: new Date(now()), expiresAt: new Date(now() + ttlMs) };
      if (useStore) { await store.cacheSet(id, doc); return; }
      memory.delete(id);
      memory.set(id, doc);
      if (memory.size > memoryMax) memory.delete(memory.keys().next().value);
    } catch (err) {
      console.error(`Review cache could not be saved: ${err.message}`);
    }
  }

  return { get, set, enabled };
}

module.exports = { createReviewCache, cacheMaterial };
