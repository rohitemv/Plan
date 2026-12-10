'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  if (U.limited(req, 'order', 12, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  let b;
  try { b = await U.readJson(req, 2048); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  try {
    const lead = b.token ? await U.getLeadByToken(String(b.token).slice(0, 64)) : null;
    if (!lead) return U.send(res, 404, { error: 'Unknown session' });
    if (lead.status === 'paid') return U.send(res, 200, { paid: true, token: lead.token });
    const site = U.env('SITE_URL', '').replace(/\/$/, '');
    if (!site) throw new Error('SITE_URL not set');
    // A fresh order each attempt keeps a failed payment from blocking a retry.
    const orderId = U.newOrderId();
    const order = await I.cfCreateOrder({
      orderId, lead,
      returnUrl: site + '/?t=' + encodeURIComponent(lead.token) + '&o=' + encodeURIComponent(orderId),
      notifyUrl: site + '/api/webhook-cashfree',
    });
    await U.patchLead(lead.id, { order_id: orderId });
    U.send(res, 200, { orderId, paymentSessionId: order.payment_session_id, mode: U.env('CASHFREE_ENV', 'sandbox') === 'production' ? 'production' : 'sandbox', amount: I.orderAmount() });
  } catch (e) {
    console.error('create-order', e.message);
    U.send(res, 500, { error: 'Could not start payment. Please try again.' });
  }
};
