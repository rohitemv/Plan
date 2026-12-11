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


// ---- Never message someone who has already moved past this step ----
// Checks this lead as it is right now, and every other row for the same person (same email or phone), because
// people retake the quiz and each attempt is its own row. Returns a reason to skip, or null to send.
const STEP_FLOW = (key) => (M.BY_KEY[key] || {}).flow;
async function personRows(lead) {
  const c = lead.contact || {}, seen = {}, out = [];
  const add = (rs) => (rs || []).forEach((r) => { if (!seen[r.id]) { seen[r.id] = 1; out.push(r); } });
  if (c.email) add(await U.sb('GET', 'leads?contact-%3E%3Eemail=eq.' + encodeURIComponent(String(c.email).toLowerCase()) + '&limit=50').catch(() => []));
  if (c.phone) add(await U.sb('GET', 'leads?contact-%3E%3Ephone=eq.' + encodeURIComponent(c.phone) + '&limit=50').catch(() => []));
  return out;
}
async function skipReason(lead, key) {
  const flow = STEP_FLOW(key);
  if (flow === 'paid') return null;                          // the payment confirmation always goes
  const own = (await U.getLeadByToken(lead.token).catch(() => null)) || lead;   // fresh copy: they may have paid a second ago
  if (own.unsub) return 'unsubscribed';
  if (own.status === 'partial' && !(own.tracking && own.tracking.consent_at)) return 'no consent yet';   // never message a row that has no consent on file
  const okOwn = { form: own.status === 'partial', score: own.status === 'lead', book: own.status === 'paid' && !own.interested_at && !own.stage, call: own.stage === 'call_done' };
  if (flow in okOwn && !okOwn[flow]) return 'moved on (' + own.status + (own.stage ? '/' + own.stage : '') + ')';
  const all = await personRows(lead), others = all.filter((r) => r.id !== own.id);
  if (all.some((r) => r.unsub)) return 'unsubscribed on another attempt';
  if (flow === 'form' && others.some((r) => r.status === 'lead' || r.status === 'paid')) return 'finished the quiz on another attempt';
  if (flow === 'score' && others.some((r) => r.status === 'paid')) return 'already paid on another attempt';
  if (flow === 'book' && others.some((r) => r.interested_at || r.stage)) return 'already booked or contacted';
  if (flow === 'call' && others.some((r) => ['won', 'lost', 'booked'].includes(r.stage))) return 'already closed or booked';
  return null;
}

// Sends one step on WhatsApp and email, and records it on the lead so it is never sent twice.
async function sendStep(lead, key) {
  const st = M.BY_KEY[key];
  if (!st) throw new Error('unknown step ' + key);
  const why = await skipReason(lead, key).catch((e) => { console.error('skipReason', e.message); return null; });
  if (why) {
    const s2 = Object.assign({}, lead.sent || {}, { [key]: 'skipped: ' + why });
    await U.patchLead(lead.id, { sent: s2 }).catch(() => {});
    return [{ label: 'skip:' + key, at: new Date().toISOString(), result: why }];
  }
  const sent = Object.assign({}, lead.sent || {}, { [key]: new Date().toISOString() });
  try { await U.patchLead(lead.id, { sent }); } catch (e) { console.error('sent column missing? run the migration', e.message); } // mark first: a crash can skip a message but never double-send
  const cw = ctx(lead, key, 'whatsapp'), ce = ctx(lead, key, 'email');
  const log = await I.fanOut([
    ['wa:' + key, () => I.interaktTemplate({ template: (st.tplEnv && U.env(st.tplEnv)) || U.env('INTERAKT_TPL_' + key.toUpperCase()) || st.tpl || 'bg_' + key, lead, values: st.wa.vars(cw) })],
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

// The strategy shows on the page at once and a WhatsApp copy follows. If that WhatsApp send failed, try once more a few minutes later, so the copy still lands within about 15 minutes.
async function retryPaidWa(lead, now) {
  const sent = lead.sent || {};
  if (!sent.paid_0 || /^skipped/.test(String(sent.paid_0)) || sent.paid_0_wa_retry) return false;
  if (!(lead.events || []).some((e) => e.label === 'wa:paid_0' && e.error)) return false;
  if (now - new Date(lead.paid_at).getTime() < 2 * 60e3) return false;
  const st = M.BY_KEY.paid_0;
  await U.patchLead(lead.id, { sent: Object.assign({}, sent, { paid_0_wa_retry: new Date(now).toISOString() }) }).catch(() => {});   // mark first, never send a third time
  const cw = ctx(lead, 'paid_0', 'whatsapp');
  const log = await I.fanOut([['wa:paid_0:retry', () => I.interaktTemplate({ template: (st.tplEnv && U.env(st.tplEnv)) || U.env('INTERAKT_TPL_PAID_0') || st.tpl || 'bg_paid_0', lead, values: st.wa.vars(cw) })]]);
  const fresh = (await U.getLeadByToken(lead.token)) || lead;
  await U.patchLead(lead.id, { events: (fresh.events || []).concat(log).slice(-60) }).catch(() => {});
  return true;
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
      if (name === 'paid') { try { if (await retryPaidWa(lead, now)) out.sent.push(lead.id.slice(0, 8) + ':paid_0:retry'); } catch (e) { console.error('paid retry', e.message); } }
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
module.exports = { sendStep, runDue, localHour, unsubUrl, skipReason };
