'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const L = require('../lib/leadin');
const F = require('../lib/flows');

// Saves someone who finished the quiz and typed valid details with consent ticked, but has not pressed "Show my score".
// They then get the form reminders (now, 12h, 24h) until they finish.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  if (U.limited(req, 'partial', 12, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  let b;
  try { b = await U.readJson(req, 28 * 1024); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  const p = await L.parse(b, req, { needBrand: false });
  if (p.error) return U.send(res, 400, { error: p.error, field: p.field, suggest: p.suggest });
  try {
    const found = await U.sb('GET', 'leads?contact-%3E%3Eemail=eq.' + encodeURIComponent(p.contact.email) + '&status=eq.partial&limit=1').catch(() => []);
    let row = found && found[0];
    const fields = { path: p.path, score: p.score, qualified: p.qualified, answers: p.answers, contact: p.contact, tracking: p.tracking };
    if (row) row = (await U.sb('PATCH', 'leads?id=eq.' + encodeURIComponent(row.id), fields))[0];
    else row = (await U.sb('POST', 'leads', Object.assign({ token: U.newToken(), status: 'partial' }, fields)))[0];
    if (!(row.sent && row.sent.form_0)) {
      const log = await I.fanOut([['crm:partial', () => I.crmPush('form_not_submitted', row)], ['form_0', () => F.sendStep(row, 'form_0')]]);
      await U.patchLead(row.id, { events: (row.events || []).concat(log) }).catch(() => {});
    }
    U.send(res, 200, { token: row.token });
  } catch (e) { console.error('partial', e.message); U.send(res, 500, { error: 'try again' }); }
};
