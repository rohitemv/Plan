'use strict';
const dns = require('dns').promises;
const C = require('./contactcheck');

// Format checks, plus a check that the email domain can actually receive mail.
// A DNS timeout or server error never blocks a real person: only "domain does not exist / has no mail" does.
const lookups = { resolveMx: (d) => dns.resolveMx(d), resolve4: (d) => dns.resolve4(d) };
async function withTimeout(p, ms) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), ms))]); }

async function checkEmailFull(raw) {
  const f = C.checkEmail(raw);
  if (!f.ok) return f;
  try {
    const mx = await withTimeout(lookups.resolveMx(f.domain), 3000);
    if (mx && mx.length) return f;
    throw Object.assign(new Error('no mx'), { code: 'ENODATA' });
  } catch (e) {
    if (e.code === 'ENODATA') { // no MX record: a domain may still accept mail on its A record
      try { const a = await withTimeout(lookups.resolve4(f.domain), 3000); if (a && a.length) return f; } catch (e2) { if (!['ENOTFOUND', 'ENODATA'].includes(e2.code)) return f; }
      return { ok: false, error: 'This email domain cannot receive mail. Please check the spelling.' };
    }
    if (e.code === 'ENOTFOUND') return { ok: false, error: 'This email domain does not exist. Please check the spelling.' };
    return f; // timeout or resolver trouble: accept
  }
}
module.exports = { checkEmailFull, checkPhone: C.checkPhone, checkEmail: C.checkEmail, _lookups: lookups };
