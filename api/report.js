'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const { fulfil, retryReport } = require('../lib/fulfil');

// GET /api/report?token=...&o=orderId
// Returns the strategy data only after payment is confirmed.
module.exports = async (req, res) => {
  if (req.method !== 'GET') return U.send(res, 405, { error: 'GET only' });
  if (U.limited(req, 'report', 120, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  const url = new URL(req.url, 'http://x');
  const token = (url.searchParams.get('token') || '').slice(0, 64), oid = (url.searchParams.get('o') || '').slice(0, 40);
  try {
    let lead = token ? await U.getLeadByToken(token) : null;
    if (!lead) return U.send(res, 404, { error: 'Unknown session' });
    // If the webhook is late, confirm with Cashfree directly using the order saved on this lead.
    if (lead.status !== 'paid' && lead.order_id && (!oid || oid === lead.order_id)) {
      try {
        const r = await fulfil(lead.order_id, await I.cfGetOrder(lead.order_id));
        if (r.ok && r.lead) lead = r.lead;
      } catch (e) { /* keep waiting */ }
    }
    if (lead.status !== 'paid') return U.send(res, 200, { status: 'pending' });
    if (lead.report_status === 'failed') lead = await retryReport(lead);
    U.send(res, 200, {
      status: 'paid', reportStatus: lead.report_status, deadline: lead.offer_deadline,
      path: lead.path, answers: lead.answers, contact: lead.contact, score: lead.score, ai: lead.report || null,
      parts: { cro: lead.report_cro || null, intel: lead.report_intel || null, ret: lead.report_ret || null },
    });
  } catch (e) {
    console.error('report', e.message);
    U.send(res, 500, { error: 'Please refresh in a moment.' });
  }
};
