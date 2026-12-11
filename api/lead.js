'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const L = require('../lib/leadin');
const F = require('../lib/flows');
const N = require('../lib/notify');

// Final step of the form: validates contact details, saves the lead (or upgrades the partial one) and starts the follow-up.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  if (U.limited(req, 'lead', 20, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  let b;
  try { b = await U.readJson(req, 28 * 1024); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  const p = await L.parse(b, req, { needBrand: true });
  if (p.error) return U.send(res, 400, { error: p.error, field: p.field, suggest: p.suggest });
  try {
    const now = new Date().toISOString();
    let row = null;
    const prev = b.token ? await U.getLeadByToken(String(b.token).slice(0, 64)) : null;
    if (prev && prev.status === 'partial') {   // same person finishing the form: upgrade instead of creating a second row
      const r = await U.sb('PATCH', 'leads?id=eq.' + encodeURIComponent(prev.id) + '&status=eq.partial', {
        status: 'lead', scored_at: now, path: p.path, score: p.score, qualified: p.qualified, answers: p.answers, contact: p.contact, tracking: Object.assign({}, prev.tracking, p.tracking),
      });
      row = r && r[0];
    }
    if (!row) {
      const base = { token: U.newToken(), path: p.path, score: p.score, qualified: p.qualified, answers: p.answers, contact: p.contact, tracking: p.tracking };
      try { row = (await U.sb('POST', 'leads', Object.assign({ scored_at: now }, base)))[0]; }
      catch (e) { if (!/scored_at|column/i.test(e.message)) throw e; row = (await U.sb('POST', 'leads', base))[0]; } // migration not run yet
    }
    const log = await I.fanOut([
      ['crm:lead', () => I.crmPush(row.qualified ? 'qualified_lead' : 'lead', row)],
      ['meta:Lead', () => I.metaEvent({ name: 'Lead', eventId: 'lead_' + row.id, lead: row })],
      ['score_0', () => F.sendStep(row, 'score_0')],
      ['team:scored', () => N.teamScored(row)],
    ]);
    await U.patchLead(row.id, { events: (row.events || []).concat(log) }).catch(() => {});
    U.send(res, 200, { token: row.token, eventId: 'lead_' + row.id });
  } catch (e) {
    console.error('lead', e.message);
    U.send(res, 500, { error: 'Could not save. Please try again.' });
  }
};
