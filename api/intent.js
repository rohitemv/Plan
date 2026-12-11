'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const N = require('../lib/notify');
const T = require('../lib/track');

// Records that a paid user asked to book a strategy call, so sales can follow up.
// Also receives the anonymous quiz step beacons ({ sid, step, idx, path }) from /api/track (rewritten here to stay within Vercel Hobby's 12-function limit).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  let b;
  try { b = await U.readJson(req, 1024); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  if (b && b.sid) return T.beacon(req, res, b);
  if (U.limited(req, 'intent', 10, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  try {
    const lead = b.token ? await U.getLeadByToken(String(b.token).slice(0, 64)) : null;
    if (!lead || lead.status !== 'paid') return U.send(res, 404, { error: 'Unknown session' });
    const log = await I.fanOut([['crm:book_call', () => I.crmPush('book_call_clicked', lead)], ['team:intent', () => N.teamIntent(lead)]]);
    await U.patchLead(lead.id, { events: (lead.events || []).concat(log), interested_at: lead.interested_at || new Date().toISOString() }).catch(() => U.patchLead(lead.id, { events: (lead.events || []).concat(log) }).catch(() => {}));
    U.send(res, 200, { ok: true });
  } catch (e) { console.error('intent', e.message); U.send(res, 500, { error: 'try again' }); }
};
