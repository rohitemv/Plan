'use strict';
const U = require('../lib/util');
const I = require('../lib/integrations');
const { fulfil } = require('../lib/fulfil');

// Raw body is needed to check the signature, so the body parser is switched off below.
module.exports = Object.assign(async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  let raw;
  try { raw = await U.readRaw(req, 64 * 1024); } catch (e) { return U.send(res, 413, { error: 'too large' }); }
  const sig = req.headers['x-webhook-signature'], ts = req.headers['x-webhook-timestamp'];
  if (!I.cfVerifySignature(raw, sig, ts, U.env('CASHFREE_SECRET_KEY', ''))) return U.send(res, 401, { error: 'bad signature' });
  const age = Math.abs(Date.now() - Number(ts));
  if (!(age < 15 * 60 * 1000)) return U.send(res, 401, { error: 'stale' });

  let evt;
  try { evt = JSON.parse(raw); } catch (e) { return U.send(res, 400, { error: 'bad json' }); }
  const orderId = evt && evt.data && evt.data.order && evt.data.order.order_id;
  if (!orderId || evt.type !== 'PAYMENT_SUCCESS_WEBHOOK') return U.send(res, 200, { ignored: true });
  try {
    // Never trust the payload alone: ask Cashfree for the order's real status.
    const order = await I.cfGetOrder(orderId);
    const r = await fulfil(orderId, order);
    if (!r.ok) console.warn('webhook not fulfilled', orderId, r.reason);
    U.send(res, 200, { ok: !!r.ok });
  } catch (e) {
    console.error('webhook', e.message);
    U.send(res, 500, { error: 'retry' }); // Cashfree retries on non-2xx
  }
}, { config: { api: { bodyParser: false } } });
