'use strict';
const U = require('./util');
const I = require('./integrations');
const { generateReport } = require('./generate');
const F = require('./flows');
const N = require('./notify');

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
  let paid = rows[0];
  try { const pid = await I.cfPaymentId(orderId); if (pid) paid = (await U.patchLead(paid.id, { cf_payment_id: pid })) || paid; } catch (e) { console.error('payment id', e.message); }   // bookkeeping only; never blocks fulfilment

  const log = await I.fanOut([
    ['meta:Purchase', () => I.metaEvent({ name: 'Purchase', eventId: orderId, lead: paid, value: I.TOTAL })],
    ['crm:paid', () => I.crmPush('paid', paid)],
    ['paid_0', () => F.sendStep(paid, 'paid_0')],   // strategy link to WhatsApp and email, immediately
  ]);
  let report = null, status = 'ready';
  try { report = await generateReport(paid); } catch (e) { status = 'failed'; log.push({ label: 'report', error: String(e.message).slice(0, 200) }); }
  const done = await U.patchLead(paid.id, { report, report_status: status, events: (paid.events || []).concat(log) });
  // Every strategy that is shared also goes to the team inbox and the CRM, with the answers.
  const log2 = await I.fanOut([
    ['team:strategy', () => N.teamStrategy(done)],
    ['crm:strategy_ready', () => I.crmPush('strategy_ready', done, { report })],
  ]);
  await U.patchLead(done.id, { events: (done.events || []).concat(log2).slice(-60) }).catch(() => {});
  return { ok: true, lead: done };
}

// Rebuild a report that failed (called from /api/report). Rules-based sections still show without it.
// Time-boxed: the page must open the strategy within seconds even when the AI notes are slow or failing.
// The rules-based sections never need the report, and the page keeps working without it.
async function retryReport(lead, maxMs = 12000) {
  const work = (async () => {
    try {
      const report = await generateReport(lead);
      return await U.patchLead(lead.id, { report, report_status: 'ready' });
    } catch (e) { console.error('report retry', String(e.message).slice(0, 200)); return lead; }
  })();
  let timer;
  const cap = new Promise((ok) => { timer = setTimeout(() => ok(lead), maxMs); });
  try { return await Promise.race([work, cap]); } finally { clearTimeout(timer); }
}

module.exports = { fulfil, retryReport };
