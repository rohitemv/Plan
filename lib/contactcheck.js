'use strict';
// Pure format checks for phone numbers and email addresses. Runs in the browser and on the server.
(function (root) {
  var TYPOS = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmail.in': 'gmail.com', 'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'icloud.con': 'icloud.com', 'rediffmai.com': 'rediffmail.com' };
  var DISPOSABLE = ['mailinator.com', '10minutemail.com', 'guerrillamail.com', 'tempmail.com', 'temp-mail.org', 'yopmail.com', 'trashmail.com', 'sharklasers.com', 'getnada.com', 'throwawaymail.com', 'maildrop.cc', 'dispostable.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com', 'tempail.com', 'moakt.com'];

  function checkEmail(raw) {
    var e = String(raw || '').trim().toLowerCase();
    if (!e) return { ok: false, error: 'Please add your email.' };
    if (e.length > 160 || !/^[a-z0-9._%+\-']+@([a-z0-9\-]+\.)+[a-z]{2,}$/.test(e) || /\.\./.test(e) || /^\./.test(e) || /\.@/.test(e)) return { ok: false, error: 'This email does not look right. Please check it.' };
    var d = e.split('@')[1];
    if (TYPOS[d]) return { ok: false, error: 'Did you mean ' + e.split('@')[0] + '@' + TYPOS[d] + '?', suggest: e.split('@')[0] + '@' + TYPOS[d] };
    if (DISPOSABLE.indexOf(d) > -1) return { ok: false, error: 'Please use a real email address that you check, not a temporary one.' };
    return { ok: true, email: e, domain: d };
  }

  // Returns { ok, e164, error }. Digits only checks, by country where the rules are well known.
  function checkPhone(raw) {
    var s = String(raw || '').trim(), plus = s.charAt(0) === '+', d = s.replace(/\D/g, '');
    if (!d) return { ok: false, error: 'Please add your WhatsApp number.' };
    var bad = 'Please enter a valid WhatsApp number, with the country code.';
    if (/^(\d)\1+$/.test(d) || /^(0123456789|1234567890|9876543210|0987654321)$/.test(d.slice(-10))) return { ok: false, error: bad };
    var cc, nat;
    if (plus || d.length > 10) {
      if (!plus && d.length === 11 && d.charAt(0) === '0') { cc = '91'; nat = d.slice(1); }
      else {
        var codes = ['971', '91', '44', '61', '1'];
        for (var i = 0; i < codes.length; i++) if (d.indexOf(codes[i]) === 0) { cc = codes[i]; nat = d.slice(codes[i].length); break; }
        if (!cc) { if (d.length < 8 || d.length > 15) return { ok: false, error: bad }; return { ok: true, e164: '+' + d }; }
      }
    } else { cc = '91'; nat = d; }
    var ok = true;
    if (cc === '91') ok = /^[6-9]\d{9}$/.test(nat);
    else if (cc === '971') ok = /^5\d{8}$/.test(nat);
    else if (cc === '44') ok = /^7\d{9}$/.test(nat);
    else if (cc === '61') ok = /^4\d{8}$/.test(nat);
    else if (cc === '1') ok = /^[2-9]\d{2}[2-9]\d{6}$/.test(nat);
    if (ok && new Set(nat.split('')).size <= 2) ok = false;
    return ok ? { ok: true, e164: '+' + cc + nat } : { ok: false, error: bad };
  }

  var api = { checkEmail: checkEmail, checkPhone: checkPhone };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ContactCheck = api;
})(typeof window !== 'undefined' ? window : this);
