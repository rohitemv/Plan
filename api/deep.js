'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const N = require('../lib/notify');
const D = require('../lib/deep');
const TL = require('../lib/teamlink');

// GET /api/deep?token=...&part=cro|intel|ret
// Builds one personalised part of the strategy after payment. Each part runs in its own request.
// Returns { status: 'ready', data } | { status: 'working' } | { status: 'failed' } | { status: 'pending' } (not paid yet).
const ago = (iso) => (Date.now() - new Date(iso).getTime()) / 1000;

async function finishIfAll(token) {
  const lead = await U.getLeadByToken(token);
  if (!lead || lead.status !== 'paid') return;   // team previews of unpaid leads never trigger the 'audit ready' alert
  const need = /^d2c/.test(lead.path || '') ? ['cro', 'intel', 'ret'] : ['intel', 'ret'];
  if (!need.every((p) => D.partOf(lead, p))) return;
  if ((lead.events || []).some((e) => e.label === 'deep:done')) return;
  await U.patchLead(lead.id, { events: (lead.events || []).concat([{ label: 'deep:done', at: new Date().toISOString() }]).slice(-80) }).catch(() => {});
  const txt = [I.reportText(lead.report), D.deepText(lead)].filter(Boolean).join('\n\n');
  await I.fanOut([['team:audit', () => N.teamStrategy(lead, D.deepText(lead))], ['crm:audit', () => I.crmPush('strategy_ready', lead, { report: lead.report, report_text: txt })]]);
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return U.send(res, 405, { error: 'GET only' });
  if (U.limited(req, 'deep', 90, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  const url = new URL(req.url, 'http://x');
  const token = (url.searchParams.get('token') || '').slice(0, 64), part = url.searchParams.get('part');
  if (!D.PARTS[part]) return U.send(res, 400, { error: 'unknown part' });
  try {
    let lead = token ? await U.getLeadByToken(token) : null;
    if (!lead) return U.send(res, 404, { error: 'Unknown session' });
    // The competition insight (intel) is the free first section of the strategy: allowed before payment, once the quiz is finished (an email is on the lead). Every other part stays behind payment.
    const freeIntel = part === 'intel' && lead.status !== 'paid' && !!(lead.contact && lead.contact.email);
    if (lead.status !== 'paid' && !freeIntel && !TL.verify(token, url.searchParams.get('tv'))) return U.send(res, 200, { status: 'pending' });
    const have = D.partOf(lead, part);
    if (have) return U.send(res, 200, { status: 'ready', data: have });
    const ev = lead.events || [];
    const started = ev.filter((e) => e.label === 'deep:' + part + ':start').pop();
    const fails = ev.filter((e) => e.label === 'deep:' + part + ':failed'), failed = fails.length, lastFail = fails[fails.length - 1];
    if (started && ago(started.at) < 75 && !(lastFail && lastFail.at >= started.at)) return U.send(res, 200, { status: 'working' });
    if (failed >= 2) return U.send(res, 200, { status: 'failed' });
    await U.patchLead(lead.id, { events: ev.concat([{ label: 'deep:' + part + ':start', at: new Date().toISOString() }]).slice(-80) }).catch(() => {});
    try {
      const data = await D.PARTS[part](lead);
      await D.savePart(lead, part, data);
      await finishIfAll(token).catch((e) => console.error('deep finish', e.message));
      return U.send(res, 200, { status: 'ready', data });
    } catch (e) {
      console.error('deep', part, e.message);
      const fresh = (await U.getLeadByToken(token)) || lead;
      await U.patchLead(lead.id, { events: (fresh.events || []).concat([{ label: 'deep:' + part + ':failed', at: new Date().toISOString(), error: String(e.message).slice(0, 160) }]).slice(-80) }).catch(() => {});
      return U.send(res, 200, { status: failed + 1 >= 2 ? 'failed' : 'working' });
    }
  } catch (e) {
    console.error('deep', e.message);
    U.send(res, 500, { error: 'Please refresh in a moment.' });
  }
};
