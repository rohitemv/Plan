'use strict';
const { env } = require('./util');

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Sends through Resend's REST API. Needs RESEND_API_KEY and a verified sending domain (see README).
async function sendMail({ to, subject, html, text, replyTo, unsubUrl }) {
  const key = env('RESEND_API_KEY');
  if (!key || !env('MAIL_FROM')) return { skipped: 'email not configured (RESEND_API_KEY and MAIL_FROM)' };
  const headers = {};
  if (unsubUrl) { headers['List-Unsubscribe'] = '<' + unsubUrl + '>'; headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click'; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env('MAIL_FROM'), to: Array.isArray(to) ? to : [to], subject, html, text, reply_to: replyTo || env('REPLY_TO', env('TEAM_EMAIL', undefined)), headers }),
  });
  if (!r.ok) throw new Error('Resend ' + r.status + ': ' + (await r.text()).slice(0, 200));
  return { status: r.status };
}

// Branded wrapper for emails to customers.
function wrap({ preheader, paras, cta, unsubUrl }) {
  const p = paras.map((x) => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#1d1633">' + x + '</p>').join('');
  const btn = cta ? '<p style="margin:22px 0"><a href="' + esc(cta.url) + '" style="background:#5e17eb;color:#fff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:12px;display:inline-block">' + esc(cta.label) + '</a></p>' : '';
  const un = unsubUrl ? '<p style="margin:18px 0 0;font-size:12px;color:#7a7488">You are receiving this because you used the Brand Growth quiz by Emveto. <a href="' + esc(unsubUrl) + '" style="color:#7a7488">Stop these emails and WhatsApp messages</a>.</p>' : '';
  return '<!doctype html><html><body style="margin:0;background:#f7f5fc;font-family:Open Sans,Arial,sans-serif"><span style="display:none;max-height:0;overflow:hidden">' + esc(preheader || '') + '</span><div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="font-weight:800;font-size:22px;color:#5e17eb;margin-bottom:14px">Emveto</div><div style="background:#fff;border-radius:16px;padding:26px 24px">' + p + btn + '</div>' + un + '</div></body></html>';
}
const strip = (h) => String(h).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

module.exports = { sendMail, wrap, esc, strip };
