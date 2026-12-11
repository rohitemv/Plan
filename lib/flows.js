'use strict';
const U = require('./util');
const I = require('./integrations');
const M = require('./messages');
const { sendMail, wrap, strip } = require('./mail');

const site = () => U.env('SITE_URL', '').replace(/\/$/, '');
const unsubUrl = (lead) => site() + '/api/unsub?t=' + lead.token;
// Recipient's local hour, from the country code. Used so marketing WhatsApp messages never land at night.
function localHour(phone, now) {
  const d = String(phone || '').replace(/\D/g, '');
  const off = d.startsWith('971') ? 4 : d.startsWith('91') || d.length === 10 ? 5.5 : d.startsWith('44') ? 0 : d.startsWith('61') ? 11 : d.startsWith('1') ? -6 : 5.5;
  return new Date(now + off * 3600 * 1000).getUTCHours();
}

function ctx(lead, key, ch) {
  const c = lead.contact || {};
  const first = String(c.name || 'there').trim().split(/\s+/)[0];
  const hoursLeft = lead.offer_deadline ? Math.floor((new Date(lead.offer_deadline).getTime() - Date.now()) / 3600000) : 0;
  return { first, brand: c.brand || 'your business', score: lead.score, hoursLeft, link: site() + '/?t=' + lead.token + '&utm_source=' + ch + '&utm_campaign=' + key };
}

// Sends one step on WhatsApp and email, and records it on the lead so it is never sent twice.
async function sendStep(lead, key) {
  const st = M.BY_KEY[key];
  if (!st) throw new Error('unknown step ' + key);
  const sent = Object.assign({}, lead.sent || {}, { [key]: new Date().toISOString() });
  try { await U.patchLead(lead.id, { sent }); } catch (e) { console.error('sent column missing? run the migration', e.message); } // mark first: a crash can skip a message but never double-send
  const cw = ctx(lead, key, 'whatsapp'), ce = ctx(lead, key, 'email');
  const log = await I.fanOut([
    ['wa:' + key, () => I.interaktTemplate({ templateEnv: st.tplEnv, template: st.tplEnv ? undefined : (U.env('INTERAKT_TPL_' + key.toUpperCase()) || st.tpl || 'bg_' + key), lead, values: st.wa.vars(cw) })],
    ['mail:' + key, async () => {
      const em = st.email, paras = em.paras(ce), cta = em.cta ? em.cta(ce) : null, un = unsubUrl(lead);
      const html = wrap({ preheader: M.fill(em.preheader, ce), paras, cta, unsubUrl: un });
      return sendMail({ to: lead.contact.email, subject: M.fill(em.subject, ce), html, text: strip(paras.join('\n\n')) + (cta ? '\n\n' + cta.url : '') + '\n\nStop messages: ' + un, unsubUrl: un });
    }],
  ]);
  const fresh = (await U.getLeadByToken(lead.token)) || lead;
  await U.patchLead(lead.id, { events: (fresh.events || []).concat(log).slice(-60) }).catch(() => {});
  return log;
}

const iso = (ms) => new Date(ms).toISOString();
const FLOW_QUERIES = (now) => ({
  form: { steps: ['form_0', 'form_12', 'form_24'], q: 'status=eq.partial&unsub=eq.false&created_at=gte.' + iso(now - 72 * 3600e3), base: (l) => l.created_at },
  score: { steps: ['score_0', 'score_12', 'score_24', 'score_48'], q: 'status=eq.lead&unsub=eq.false&scored_at=gte.' + iso(now - 6 * 86400e3), base: (l) => l.scored_at || l.created_at },
  paid: { steps: ['paid_0'], q: 'status=eq.paid&unsub=eq.false&paid_at=gte.' + iso(now - 2 * 86400e3), base: (l) => l.paid_at },
  book: { steps: ['book_12', 'book_24', 'book_48'], q: 'status=eq.paid&unsub=eq.false&interested_at=is.null&stage=is.null&paid_at=gte.' + iso(now - 6 * 86400e3), base: (l) => l.paid_at },
  call: { steps: ['call_0', 'call_1', 'call_3', 'call_5', 'call_8', 'call_12'], q: 'stage=eq.call_done&unsub=eq.false&stage_at=gte.' + iso(now - 20 * 86400e3), base: (l) => l.stage_at },
});

// Called every few minutes by a scheduler. Sends whatever is due, and nothing twice.
async function runDue(now) {
  now = now || Date.now();
  const out = { checked: 0, sent: [], skipped: [], waiting: 0 };
  const flows = FLOW_QUERIES(now);
  for (const [name, f] of Object.entries(flows)) {
    const rows = await U.sb('GET', 'leads?' + f.q + '&limit=100');
    for (const lead of rows || []) {
      out.checked++;
      const base = new Date(f.base(lead) || lead.created_at).getTime();
      const sent = lead.sent || {};
      const due = f.steps.filter((k) => !sent[k] && now >= base + M.BY_KEY[k].afterH * 3600e3);
      if (!due.length) continue;
      const key = due[due.length - 1];                      // if the scheduler was down, send only the latest due step
      const st = M.BY_KEY[key];
      if (st.afterH > 0 && st.category === 'MARKETING') {   // quiet hours for WhatsApp: 9am to 9pm in their time zone
        const h = localHour(lead.contact && lead.contact.phone, now);
        if (h < 9 || h >= 21) { out.waiting++; continue; }
      }
      const skipped = due.slice(0, -1);
      if (st.wa.needsDeadline && ctx(lead, key, 'x').hoursLeft <= 0) skipped.push(key);
      if (skipped.length) {
        const s2 = Object.assign({}, sent); skipped.forEach((k) => { s2[k] = 'skipped'; });
        await U.patchLead(lead.id, { sent: s2 }); lead.sent = s2; out.skipped.push(...skipped.map((k) => lead.id.slice(0, 8) + ':' + k));
        if (skipped.includes(key)) continue;
      }
      try { await sendStep(lead, key); out.sent.push(lead.id.slice(0, 8) + ':' + key); } catch (e) { console.error('step', key, e.message); }
    }
  }
  return out;
}
module.exports = { sendStep, runDue, localHour, unsubUrl };
