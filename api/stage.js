'use strict';
const U = require('../lib/util');
const T = require('../lib/track');

// For the Emveto team (and the CRM, if it can call a webhook). Moves a person between follow-up flows.
// POST /api/stage   header: x-admin-key: <ADMIN_KEY>   body: { "email" | "phone" | "token": "...", "stage": "call_done" | "booked" | "won" | "lost" | "unsub" | "clear", "note": "optional reason" }
const STAGES = { call_done: 'call_done', booked: 'booked', won: 'won', lost: 'lost' };
module.exports = async (req, res) => {
  if (req.method === 'GET') return T.funnel(req, res);   // /api/funnel?key=<ADMIN_KEY> is rewritten here (Hobby plan allows 12 functions)
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  const key = U.env('ADMIN_KEY'), given = String(req.headers['x-admin-key'] || '');
  if (!key || given.length !== key.length || !require('crypto').timingSafeEqual(Buffer.from(given), Buffer.from(key))) return U.send(res, 401, { error: 'unauthorised' });
  let b;
  try { b = await U.readJson(req, 4096); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  try {
    let q = '';
    if (b.token) q = 'token=eq.' + encodeURIComponent(String(b.token).slice(0, 64));
    else if (b.email) q = 'contact-%3E%3Eemail=eq.' + encodeURIComponent(String(b.email).trim().toLowerCase());
    else if (b.phone) q = 'contact-%3E%3Ephone=eq.' + encodeURIComponent(String(b.phone).trim());
    else return U.send(res, 400, { error: 'give token, email or phone' });
    const rows = await U.sb('GET', 'leads?' + q + '&order=created_at.desc&limit=1');
    const lead = rows && rows[0];
    if (!lead) return U.send(res, 404, { error: 'not found' });
    const now = new Date().toISOString(), patch = {};
    if (b.stage === 'unsub') patch.unsub = true;
    else if (b.stage === 'clear') { patch.stage = null; patch.stage_at = null; }
    else if (STAGES[b.stage]) {
      patch.stage = STAGES[b.stage]; patch.stage_at = now;
      if (b.stage === 'booked') patch.interested_at = lead.interested_at || now;
    } else return U.send(res, 400, { error: 'stage must be call_done, booked, won, lost, unsub or clear' });
    patch.events = (lead.events || []).concat([{ label: 'stage:' + b.stage, at: now, note: String(b.note || '').slice(0, 300) }]).slice(-60);
    await U.patchLead(lead.id, patch);
    U.send(res, 200, { ok: true, stage: b.stage });
  } catch (e) { console.error('stage', e.message); U.send(res, 500, { error: 'failed' }); }
};
