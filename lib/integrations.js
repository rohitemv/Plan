'use strict';
const { env, sha256, splitPhone } = require('./util');

// The customer pays ₹499 in total, GST included (18%). Taxable value = 499 / 1.18, GST is the rest.
const TOTAL = 499;
const GST_RATE = 0.18;
const round2 = (n) => Math.round(n * 100) / 100;
const PRICE = round2(TOTAL / (1 + GST_RATE));  // 422.88
const GST = round2(TOTAL - PRICE);             // 76.12
// First-run safety: set TEST_ORDER_AMOUNT (1 to 10) in Vercel to charge that amount instead. Remove it before launch.
function orderAmount() {
  const t = Number(env('TEST_ORDER_AMOUNT', ''));
  return t >= 1 && t <= 10 ? round2(t) : TOTAL;
}

// ---------- Cashfree ----------
function cfBase() { return env('CASHFREE_ENV', 'sandbox') === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg'; }
function cfHeaders() {
  return {
    'x-client-id': env('CASHFREE_APP_ID', ''),
    'x-client-secret': env('CASHFREE_SECRET_KEY', ''),
    'x-api-version': env('CASHFREE_API_VERSION', '2023-08-01'),
    'Content-Type': 'application/json',
  };
}
async function cfCreateOrder({ orderId, lead, returnUrl, notifyUrl }) {
  const c = lead.contact || {};
  const digits = String(c.phone || '').replace(/\D/g, '').slice(-10);
  const r = await fetch(cfBase() + '/orders', {
    method: 'POST', headers: cfHeaders(),
    body: JSON.stringify({
      order_id: orderId, order_amount: orderAmount(), order_currency: 'INR',
      customer_details: { customer_id: 'c_' + lead.id.replace(/-/g, '').slice(0, 20), customer_name: String(c.name || 'Customer').slice(0, 100), customer_email: c.email, customer_phone: digits },
      order_meta: { return_url: returnUrl, notify_url: notifyUrl },
      order_note: '6-month growth strategy: Rs 499 including 18% GST',
    }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error('Cashfree create order ' + r.status + ': ' + t.slice(0, 300));
  return JSON.parse(t);
}
async function cfGetOrder(orderId) {
  const r = await fetch(cfBase() + '/orders/' + encodeURIComponent(orderId), { headers: cfHeaders() });
  const t = await r.text();
  if (!r.ok) throw new Error('Cashfree get order ' + r.status + ': ' + t.slice(0, 300));
  return JSON.parse(t);
}
// The payment attempts for an order. We store the id of the successful one so the sale can be matched to Cashfree's dashboard.
async function cfPaymentId(orderId) {
  const r = await fetch(cfBase() + '/orders/' + encodeURIComponent(orderId) + '/payments', { headers: cfHeaders() });
  if (!r.ok) throw new Error('Cashfree payments ' + r.status);
  const list = JSON.parse(await r.text());
  const ok = (Array.isArray(list) ? list : []).find((p) => p.payment_status === 'SUCCESS') || null;
  return ok ? String(ok.cf_payment_id) : null;
}
// Cashfree signs: base64( HMAC-SHA256( timestamp + rawBody, secretKey ) )
function cfVerifySignature(rawBody, signature, timestamp, secret) {
  const crypto = require('crypto');
  if (!signature || !timestamp || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(String(timestamp) + rawBody).digest('base64');
  const a = Buffer.from(expected), b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- Meta Conversions API ----------
async function metaEvent({ name, eventId, lead, value, req }) {
  const pixel = env('META_PIXEL_ID'), token = env('META_CAPI_TOKEN');
  if (!pixel || !token) return { skipped: 'meta not configured' };
  const c = lead.contact || {}, t = lead.tracking || {};
  const phone = String(c.phone || '').replace(/\D/g, '');
  const user = {
    em: c.email ? [sha256(String(c.email).trim().toLowerCase())] : undefined,
    ph: phone ? [sha256(phone)] : undefined,
    fbp: t.fbp || undefined, fbc: t.fbc || undefined,
    client_ip_address: t.ip || undefined, client_user_agent: t.ua || undefined,
    external_id: [sha256(lead.id)],
  };
  const ev = {
    event_name: name, event_time: Math.floor(Date.now() / 1000), event_id: eventId, action_source: 'website',
    event_source_url: t.url || env('SITE_URL'), user_data: user,
  };
  if (value) ev.custom_data = { currency: 'INR', value };
  const body = { data: [ev] };
  if (env('META_TEST_EVENT_CODE')) body.test_event_code = env('META_TEST_EVENT_CODE');
  const r = await fetch('https://graph.facebook.com/v21.0/' + pixel + '/events?access_token=' + encodeURIComponent(token), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return { status: r.status };
}

// ---------- Interakt (approved templates only) ----------
async function interaktTemplate({ templateEnv, template, lead, values }) {
  const key = env('INTERAKT_API_KEY'), tpl = template || env(templateEnv);
  if (!key || !tpl) return { skipped: 'interakt not configured' };
  const p = splitPhone((lead.contact || {}).phone);
  const r = await fetch('https://api.interakt.ai/v1/public/message/', {
    method: 'POST', headers: { Authorization: 'Basic ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ countryCode: p.countryCode, phoneNumber: p.phoneNumber, callbackData: lead.id, type: 'Template', template: { name: tpl, languageCode: 'en', bodyValues: values } }),
  });
  if (!r.ok) throw new Error('Interakt ' + r.status + ': ' + (await r.text()).slice(0, 160));
  return { status: r.status };
}

// ---------- CRM (generic JSON webhook until the real API is confirmed) ----------
// Plain-text versions for CRM notes (the structured answers/report are still sent too).
const L = (a) => (a || []).map((x) => '- ' + x).join('\n');
function answersText(lead) { return ((lead.answers || {}).qa || []).map((x) => x.q + ' ' + x.a).join('\n'); }
function reportText(r) {
  if (!r) return '';
  const s = r.site || {};
  let t = 'POSITIONING AND OFFER\nPositioning: ' + (s.positioning || '') + '\nOffer: ' + (s.offer || '') + '\nProof seen:\n' + L(s.proof_seen) + '\nProof to add:\n' + L(s.proof_missing);
  t += '\n\nCOMPETITORS\n' + (r.competitors || []).map((c) => c.name + ': ' + c.positioning + ' | Offer: ' + c.offer + ' | How to stand apart: ' + c.how_to_differ).join('\n');
  t += '\n\nGROUPS AND HOOKS\n' + (r.groups || []).map((g) => g.name + ': ' + g.why + '\n' + L(g.hooks)).join('\n');
  t += '\n\nCONCEPTS\n' + (r.concepts || []).map((c) => c.name + ' (' + c.group + ', ' + c.stage + ', ' + c.format + ')\nHook: ' + c.hook + '\nScript: ' + c.script).join('\n\n');
  t += '\n\nRETENTION MESSAGES\n' + (r.retention || []).map((m) => m.flow + ' via ' + m.channel + ': ' + m.copy).join('\n');
  return t;
}
async function crmPush(stage, lead, extra) {
  const url = env('CRM_WEBHOOK_URL');
  if (!url) return { skipped: 'crm not configured' };
  const c = lead.contact || {};
  const headers = { 'Content-Type': 'application/json' };
  const auth = env('CRM_AUTH_HEADER');
  if (auth) headers.Authorization = auth;
  const r = await fetch(url, {
    method: 'POST', headers,
    body: JSON.stringify(Object.assign({ stage, lead_id: lead.id, name: c.name, business: c.brand, phone: c.phone, email: c.email, path: lead.path, score: lead.score, qualified: !!lead.qualified, paid: lead.status === 'paid', order_id: lead.order_id || null,
      website: (lead.answers || {}).site || '', instagram: (lead.answers || {}).insta || '', answers: (lead.answers || {}).qa || [], answers_text: answersText(lead), utm: (lead.tracking || {}).utm || {},
      strategy_link: env('SITE_URL', '').replace(/\/$/, '') + '/?t=' + lead.token }, { report_text: extra && extra.report ? reportText(extra.report) : '' }, extra || {})),
  });
  return { status: r.status };
}

// Run side effects without letting one failure block the rest. Returns a log for the lead's events column.
async function fanOut(tasks) {
  const out = [];
  await Promise.all(tasks.map(async ([label, fn]) => {
    try { out.push({ label, at: new Date().toISOString(), result: await fn() }); }
    catch (e) { out.push({ label, at: new Date().toISOString(), error: String(e.message || e).slice(0, 200) }); }
  }));
  return out;
}

module.exports = { reportText, PRICE, GST, TOTAL, orderAmount, cfCreateOrder, cfGetOrder, cfPaymentId, cfVerifySignature, metaEvent, interaktTemplate, crmPush, fanOut };
