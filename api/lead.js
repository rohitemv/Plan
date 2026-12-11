'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');

const PATHS = ['d2c-ran', 'd2c-new', 'svc-ran', 'svc-new', 'coach-ran', 'coach-new'];
const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  if (U.limited(req, 'lead', 20, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  let b;
  try { b = await U.readJson(req, 24 * 1024); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }

  const c = b.contact || {}, a = b.answers || {};
  const contact = { name: s(c.name, 100), brand: s(c.brand, 120), phone: s(c.phone, 30), email: s(c.email, 160).toLowerCase() };
  if (!contact.name || !contact.brand || contact.phone.replace(/\D/g, '').length < 10 || !/^\S+@\S+\.\S+$/.test(contact.email)) return U.send(res, 400, { error: 'Check your details' });
  if (b.consent !== true) return U.send(res, 400, { error: 'Please tick the consent box' });
  if (!PATHS.includes(b.path)) return U.send(res, 400, { error: 'Unknown path' });

  const answers = {
    site: s(a.site, 200), insta: s(a.insta, 120), comps: (Array.isArray(a.comps) ? a.comps : []).slice(0, 5).map((x) => s(x, 80)).filter(Boolean),
    labels: Object.fromEntries(Object.entries(a.labels || {}).slice(0, 40).map(([k, v]) => [s(k, 30), s(v, 120)])),
    marketLabel: s(a.marketLabel, 60), catLabel: s(a.catLabel, 80), offerLabel: s(a.offerLabel, 80),
    raw: JSON.stringify(a.raw || {}).length < 6000 ? (a.raw || {}) : {},
  };
  const t = b.tracking || {};
  const tracking = {
    fbp: s(t.fbp, 120), fbc: s(t.fbc, 200), url: s(t.url, 300), utm: Object.fromEntries(Object.entries(t.utm || {}).slice(0, 8).map(([k, v]) => [s(k, 30), s(v, 100)])),
    ip: (req.headers['x-forwarded-for'] || '').split(',')[0].trim(), ua: s(req.headers['user-agent'], 300),
  };
  try {
    const row = (await U.sb('POST', 'leads', {
      token: U.newToken(), path: b.path, score: Math.max(0, Math.min(100, parseInt(b.score, 10) || 0)), qualified: !!b.qualified,
      answers, contact, tracking: Object.assign(tracking, { consent_at: new Date().toISOString() }),
    }))[0];
    const log = await I.fanOut([
      ['crm:lead', () => I.crmPush(row.qualified ? 'qualified_lead' : 'lead', row)],
      ['meta:Lead', () => I.metaEvent({ name: 'Lead', eventId: 'lead_' + row.id, lead: row })],
      ['interakt:lead', () => I.interaktTemplate({ templateEnv: 'INTERAKT_TEMPLATE_LEAD', lead: row, values: [contact.name.split(' ')[0], String(row.score)] })],
    ]);
    await U.patchLead(row.id, { events: log }).catch(() => {});
    U.send(res, 200, { token: row.token, eventId: 'lead_' + row.id });
  } catch (e) {
    console.error('lead', e.message);
    U.send(res, 500, { error: 'Could not save. Please try again.' });
  }
};
