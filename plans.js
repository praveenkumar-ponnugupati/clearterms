// ClearTerms subscription plans: what each plan allows, and which plan a signed-in person is on.
// The plan is checked on the server before any AI call (see ai-service.js); the page only shows it.
//
// A person's plan is stored in Firestore at plans/{uid}, written only by the server (later, from the
// payment provider's notices). Nobody can change their own plan: firestore.rules has no write rule for it.
// Until payments exist, everyone is on Free unless PLAN_OVERRIDES gives an account a plan for testing,
// e.g. PLAN_OVERRIDES="<uid>:pro,<uid>:basic" (account ids, never email addresses).

// Pages are counted as 3,000 characters, about one printed page of an agreement.
const CHARS_PER_PAGE = 3000;

// Limits per calendar month (UTC). library: saved agreements (null = no limit). pages: longest document.
const PLANS = {
  free: { id: 'free', name: 'Free', priceUsd: 0, analyze: 3, chat: 10, library: 3, pages: 20, features: [] },
  basic: { id: 'basic', name: 'Basic', priceUsd: 4.99, analyze: 15, chat: 100, library: 50, pages: 50, features: [] },
  plus: { id: 'plus', name: 'Plus', priceUsd: 9.99, analyze: 40, chat: 250, library: null, pages: 150, features: ['compare', 'reminders', 'ask_library'] },
  pro: { id: 'pro', name: 'Pro', priceUsd: 12.99, analyze: 60, chat: 400, library: null, pages: 300, features: ['compare', 'reminders', 'ask_library', 'legal_checks', 'deep_review', 'pdf_report'] }
};
const PLAN_ORDER = ['free', 'basic', 'plus', 'pro'];
// Statuses from a payment provider that keep a paid plan working.
const ACTIVE = new Set(['active', 'trialing', 'past_due']);

function parseOverrides(value) {
  const out = new Map();
  for (const part of String(value || '').split(',')) {
    const [uid, plan] = part.split(':').map(s => (s || '').trim());
    if (uid && PLANS[plan]) out.set(uid, plan);
  }
  return out;
}

// The plan in effect for a stored record ({ plan, status, currentPeriodEnd }), or Free.
function effectivePlan(record, now = new Date()) {
  if (!record || !PLANS[record.plan]) return PLANS.free;
  if (record.status && !ACTIVE.has(record.status)) return PLANS.free;
  const end = record.currentPeriodEnd ? new Date(record.currentPeriodEnd) : null;
  if (end && !Number.isNaN(end.getTime()) && end < now) return PLANS.free;
  return PLANS[record.plan];
}

const maxChars = plan => plan.pages * CHARS_PER_PAGE;
const monthOf = (now = new Date()) => now.toISOString().slice(0, 7);
// The first day of next month (UTC), when monthly allowances start again.
function resetsOn(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
}

// What the page may show about the plans.
function publicPlans() {
  return PLAN_ORDER.map(id => ({ ...PLANS[id] }));
}

module.exports = { PLANS, PLAN_ORDER, CHARS_PER_PAGE, parseOverrides, effectivePlan, maxChars, monthOf, resetsOn, publicPlans };
