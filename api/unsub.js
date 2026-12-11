'use strict';
const U = require('../lib/util');

// Stops every automated WhatsApp message and email for this person. Works from the email link, or a one-click POST.
module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const t = (url.searchParams.get('t') || '').slice(0, 64);
  try {
    const lead = t ? await U.getLeadByToken(t) : null;
    if (lead && !lead.unsub) await U.patchLead(lead.id, { unsub: true });
  } catch (e) { console.error('unsub', e.message); }
  if (req.method === 'POST') return U.send(res, 200, { ok: true });
  res.statusCode = 200; res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:Arial,sans-serif;max-width:480px;margin:60px auto;padding:0 18px;color:#1d1633"><h2>You are unsubscribed</h2><p>You will not get any more automated messages from Emveto about Brand Growth. Your strategy link still works.</p></body>');
};
