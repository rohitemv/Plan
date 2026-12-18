'use strict';
const U = require('./util');

// Anonymous quiz step beacon: { sid, step, idx, path }. No personal data, only which screen a random session id reached.
async function beacon(req, res, b) {
  if (U.limited(req, 'track', 400, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  const sid = String(b.sid || ''), step = String(b.step || ''), idx = parseInt(b.idx, 10);
  const path = b.path == null ? null : String(b.path);
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(sid) || !/^[a-z]{1,12}(:[A-Za-z0-9_]{1,30})?$/.test(step) || !(idx >= -1 && idx <= 999) || (path && !/^[a-z0-9-]{1,20}$/.test(path))) return U.send(res, 400, { error: 'bad input' });
  try { await U.sb('POST', 'quiz_steps', { sid, step, idx, path }, { Prefer: 'return=minimal' }); } catch (e) { console.error('track', e.message); }
  U.send(res, 200, { ok: true });
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { landing: 'Site opened (all visitors)', contact: 'Contact form (after the questions)', result: 'Score shown', checkout: 'Payment sheet opened', 'evt:quiz_partial_capture': 'Event: contact saved mid-quiz', 'evt:score_view': 'Event: score viewed', 'evt:paywall_view': 'Event: price card seen', 'evt:checkout_open': 'Event: checkout opened', 'evt:locked_tab_view': 'Event: opened a locked section',  'evt:payment_success': 'Event: payment confirmed' };
let QN = {}; try { QN = require('./qnames.json'); } catch (e) { /* run build.py to create it */ }
const label = (step, idx) => NAMES[step] || (step.startsWith('q:') ? 'Q' + (idx + 1) + '. ' + (QN[step.slice(2)] || step.slice(2)) : step);

async function funnel(req, res) {
  const key = U.env('ADMIN_KEY');
  const url = new URL(req.url, 'http://x');
  const given = String(req.headers['x-admin-key'] || url.searchParams.get('key') || '');
  if (!key || given.length !== key.length || !require('crypto').timingSafeEqual(Buffer.from(given), Buffer.from(key))) return U.send(res, 401, { error: 'unauthorised' });
  let rows;
  try { rows = await U.sb('GET', 'quiz_funnel?select=*&limit=1000'); } catch (e) { return U.send(res, 500, { error: e.message }); }
  const groups = {};
  rows.forEach((r) => { (groups[r.path || ''] = groups[r.path || ''] || []).push(r); });
  const order = Object.keys(groups).sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
  let html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quiz drop-off</title><style>body{font:15px system-ui;margin:24px;color:#1a1033}table{border-collapse:collapse;margin:8px 0 28px;min-width:560px}td,th{border-bottom:1px solid #e6e0f7;padding:7px 12px;text-align:right}td:first-child,th:first-child{text-align:left}th{background:#f4f0ff}.bad{color:#c0261c;font-weight:700}.ok{color:#17803d}h2{margin:22px 0 0}.n{color:#6b6480;max-width:720px}</style><h1>Where people drop off</h1><p class="n">Unique visitors who reached each screen. "Kept going" is the share who reached the next screen. Counts are anonymous browser sessions, so one person on two devices counts twice. Red marks a loss above 30%.</p>';
  const land = (groups[''] || []).find((r) => r.step === 'landing');
  if (land) html += '<p><b>Visitors who opened the site:</b> ' + land.sessions + ' all time, ' + land.sessions_7d + ' in the last 7 days.</p>';
  order.forEach((p) => {
    const all = groups[p].sort((a, b) => a.idx - b.idx || b.sessions - a.sessions);
    const g = all.filter((r) => !r.step.startsWith('evt:')), evs = all.filter((r) => r.step.startsWith('evt:'));
    html += '<h2>' + (p ? 'Path: ' + esc(p) : 'Everyone (before their path is known)') + '</h2><table><tr><th>Screen</th><th>All time</th><th>Last 7 days</th><th>Kept going</th><th>Of first screen</th></tr>';
    g.forEach((r, i) => {
      const top = g[0] && g[0].sessions ? Math.round((r.sessions / g[0].sessions) * 100) : null;
      const nx = g[i + 1], kept = nx && r.sessions ? Math.round((nx.sessions / r.sessions) * 100) : null;
      html += '<tr><td>' + esc(label(r.step, r.idx)) + '</td><td>' + r.sessions + '</td><td>' + r.sessions_7d + '</td><td' + (kept !== null && kept < 70 ? ' class="bad"' : ' class="ok"') + '>' + (kept === null ? '' : kept + '%') + '</td><td>' + (top === null ? '' : top + '%') + '</td></tr>';
    });
    html += '</table>';
    if (evs.length) { html += '<h3>Key events</h3><table><tr><th>Event</th><th>All time</th><th>Last 7 days</th></tr>'; evs.forEach((r) => { html += '<tr><td>' + esc(label(r.step)) + '</td><td>' + r.sessions + '</td><td>' + r.sessions_7d + '</td></tr>'; }); html += '</table>'; }
  });
  if (!rows.length) html += '<p>No data yet. Take the quiz once and reload.</p>';
  res.statusCode = 200; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(html);
}

module.exports = { beacon, funnel };
