'use strict';
const U = require('./util');
const I = require('./integrations');
const { generateReport } = require('./generate');

// Mark a lead paid exactly once, then run side effects and write the report.
// Safe to call from the webhook and from the return-page check: the second call finds status "paid" and stops.
async function fulfil(orderId, cfOrder) {
  const lead = await U.getLeadByOrder(orderId);
  if (!lead) return { ok: false, reason: 'unknown order' };
  if (cfOrder.order_status !== 'PAID') return { ok: false, reason: 'not paid: ' + cfOrder.order_status };
  if (Math.abs(Number(cfOrder.order_amount) - I.orderAmount()) > 0.01) return { ok: false, reason: 'amount mismatch' };
  if (lead.status === 'paid') return { ok: true, already: true, lead };

  const now = Date.now();
  // Conditional update: only one caller can flip lead -> paid.
  const rows = await U.sb('PATCH', 'leads?id=eq.' + encodeURIComponent(lead.id) + '&status=eq.lead', {
    status: 'paid', paid_at: new Date(now).toISOString(), offer_deadline: new Date(now + 72 * 3600 * 1000).toISOString(), report_status: 'pending',
  });
  if (!rows || !rows.length) return { ok: true, already: true, lead: await U.getLeadByOrder(orderId) };
  const paid = rows[0];

  const log = await I.fanOut([
    ['meta:Purchase', () => I.metaEvent({ name: 'Purchase', eventId: orderId, lead: paid, value: I.TOTAL })],
    ['crm:paid', () => I.crmPush('paid', paid)],
    ['interakt:paid', () => I.interaktTemplate({ templateEnv: 'INTERAKT_TEMPLATE_PAID', lead: paid, values: [(paid.contact.name || '').split(' ')[0], U.env('SITE_URL', '').replace(/\/$/, '') + '/?t=' + paid.token] })],
  ]);
  let report = null, status = 'ready';
  try { report = await generateReport(paid); } catch (e) { status = 'failed'; log.push({ label: 'report', error: String(e.message).slice(0, 200) }); }
  const done = await U.patchLead(paid.id, { report, report_status: status, events: (paid.events || []).concat(log) });
  return { ok: true, lead: done };
}

// Rebuild a report that failed (called from /api/report). Rules-based sections still show without it.
async function retryReport(lead) {
  try {
    const report = await generateReport(lead);
    return await U.patchLead(lead.id, { report, report_status: 'ready' });
  } catch (e) { return lead; }
}

module.exports = { fulfil, retryReport };
