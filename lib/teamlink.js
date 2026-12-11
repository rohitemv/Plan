'use strict';
const crypto = require('crypto');
const U = require('./util');

// Signed link for the Emveto team: opens the full strategy of a lead even before they pay.
// tv = first 24 hex chars of HMAC-SHA256(ADMIN_KEY, 'team:' + token). Without ADMIN_KEY there is no team link.
const sig = (token) => (U.env('ADMIN_KEY') ? crypto.createHmac('sha256', U.env('ADMIN_KEY')).update('team:' + token).digest('hex').slice(0, 24) : '');
function verify(token, given) {
  const want = sig(token), g = String(given || '');
  return !!want && g.length === want.length && crypto.timingSafeEqual(Buffer.from(g), Buffer.from(want));
}
const link = (lead) => U.env('SITE_URL', '').replace(/\/$/, '') + '/?t=' + lead.token + (sig(lead.token) ? '&tv=' + sig(lead.token) : '');
module.exports = { sig, verify, link };
