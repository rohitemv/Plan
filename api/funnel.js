'use strict';
const U = require('../lib/util');

// Admin page: where people drop off in the quiz. Open https://<site>/api/funnel?key=<ADMIN_KEY>
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { landing: 'Landing page', contact: 'Contact form (after the questions)', result: 'Score shown', checkout: 'Payment sheet opened' };
const label = (step) => NAMES[step] || (step.startsWith('q:') ? 'Question: ' + step.slice(2) : step);

module.exports = async (req, res) => {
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
  order.forEach((p) => {
    const g = groups[p].sort((a, b) => a.idx - b.idx || b.sessions - a.sessions);
    html += '<h2>' + (p ? 'Path: ' + esc(p) : 'Everyone (before their path is known)') + '</h2><table><tr><th>Screen</th><th>All time</th><th>Last 7 days</th><th>Kept going (all time)</th></tr>';
    g.forEach((r, i) => {
      const nx = g[i + 1], kept = nx && r.sessions ? Math.round((nx.sessions / r.sessions) * 100) : null;
      html += '<tr><td>' + esc(label(r.step)) + '</td><td>' + r.sessions + '</td><td>' + r.sessions_7d + '</td><td' + (kept !== null && kept < 70 ? ' class="bad"' : ' class="ok"') + '>' + (kept === null ? '' : kept + '%') + '</td></tr>';
    });
    html += '</table>';
  });
  if (!rows.length) html += '<p>No data yet. Take the quiz once and reload.</p>';
  res.statusCode = 200; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(html);
};
