'use strict';
const V = require('./validate');
const PATHS = ['d2c-ran', 'd2c-new', 'svc-ran', 'svc-new', 'coach-ran', 'coach-new'];
const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

// Shared by /api/lead and /api/partial. Returns { error, field } or { contact, answers, tracking, path }.
async function parse(b, req, { needBrand, quizPartial }) {
  const c = b.contact || {}, a = b.answers || {};
  const name = s(c.name, 100), brand = s(c.brand, 120);
  if (!name) return { error: 'Please add your name.', field: 'name' };
  if (needBrand && !brand) return { error: 'Please add your business name.', field: 'brand' };
  const ph = V.checkPhone(c.phone);
  if (!ph.ok) return { error: ph.error, field: 'phone' };
  // quizPartial = the capture step after the business questions: name and WhatsApp only. Email and consent come on the final screen.
  const em = quizPartial ? { ok: true, email: '' } : await V.checkEmailFull(c.email);
  if (!em.ok) return { error: em.error, field: 'email', suggest: em.suggest };
  if (!quizPartial && b.consent !== true) return { error: 'Please tick the consent box', field: 'consent' };
  if (!PATHS.includes(b.path)) return { error: 'Unknown path' };
  const contact = { name, brand, phone: ph.e164, email: em.email };
  const answers = {
    site: s(a.site, 200), insta: s(a.insta, 120), comps: (Array.isArray(a.comps) ? a.comps : []).slice(0, 5).map((x) => s(x, 80)).filter(Boolean),
    labels: Object.fromEntries(Object.entries(a.labels || {}).slice(0, 40).map(([k, v]) => [s(k, 30), s(v, 120)])),
    qa: (Array.isArray(a.qa) ? a.qa : []).slice(0, 45).map((x) => ({ q: s(x && x.q, 140), a: s(x && x.a, 220) })),
    marketLabel: s(a.marketLabel, 60), catLabel: s(a.catLabel, 80), offerLabel: s(a.offerLabel, 80),
    stage: quizPartial ? 'quiz_partial' : 'quiz_complete',
    raw: JSON.stringify(a.raw || {}).length < 6000 ? (a.raw || {}) : {},
  };
  const t = b.tracking || {};
  const tracking = {
    fbp: s(t.fbp, 120), fbc: s(t.fbc, 200), url: s(t.url, 300), utm: Object.fromEntries(Object.entries(t.utm || {}).slice(0, 8).map(([k, v]) => [s(k, 30), s(v, 100)])),
    ip: ((req.headers['x-forwarded-for'] || '').split(',')[0] || '').trim(), ua: s(req.headers['user-agent'], 300), consent_at: quizPartial ? null : new Date().toISOString(),
  };
  return { contact, answers, tracking, path: b.path, score: Math.max(0, Math.min(100, parseInt(b.score, 10) || 0)), qualified: !!b.qualified };
}
module.exports = { parse, PATHS };
