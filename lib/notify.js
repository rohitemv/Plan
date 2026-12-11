'use strict';
const { env } = require('./util');
const { sendMail, esc } = require('./mail');

const link = (lead) => env('SITE_URL', '').replace(/\/$/, '') + '/?t=' + lead.token;
// The inbox that receives every lead and every strategy. Set TEAM_EMAIL in Vercel (nothing is hard-coded).
const teamTo = () => env('TEAM_EMAIL', '');

function qaTable(lead) {
  const a = lead.answers || {};
  const rows = (a.qa && a.qa.length ? a.qa : Object.entries(a.labels || {}).map(([q, ans]) => ({ q, a: ans })));
  return '<table style="border-collapse:collapse;width:100%;font-size:14px">' + rows.map((r) => '<tr><td style="border:1px solid #e8e5f0;padding:6px 8px;background:#faf8ff;width:45%">' + esc(r.q) + '</td><td style="border:1px solid #e8e5f0;padding:6px 8px"><b>' + esc(r.a || 'Skipped') + '</b></td></tr>').join('') + '</table>';
}
const list = (a) => '<ul style="margin:4px 0 10px 18px;padding:0">' + (a || []).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
function reportHtml(r) {
  if (!r) return '<p>The written sections were not generated (the rules-based strategy is still available on the link).</p>';
  const s = r.site || {};
  let h = '<h3>Positioning and offer</h3><p><b>Their positioning:</b> ' + esc(s.positioning) + '<br><b>Their offer:</b> ' + esc(s.offer) + '</p><p><b>Proof seen:</b></p>' + list(s.proof_seen) + '<p><b>Proof to add:</b></p>' + list(s.proof_missing);
  h += '<h3>Competitors</h3>' + (r.competitors || []).map((c) => '<p><b>' + esc(c.name) + '</b>: ' + esc(c.positioning) + ' | Offer: ' + esc(c.offer) + ' | Proof: ' + esc(c.proof) + ' | How to stand apart: ' + esc(c.how_to_differ) + '</p>').join('');
  h += '<h3>Groups and hooks</h3>' + (r.groups || []).map((g) => '<p><b>' + esc(g.name) + '</b>: ' + esc(g.why) + '</p>' + list(g.hooks)).join('');
  h += '<h3>Concepts</h3>' + (r.concepts || []).map((c) => '<p><b>' + esc(c.name) + '</b> (' + esc(c.group) + ', ' + esc(c.stage) + ', ' + esc(c.format) + ')<br>Hook: ' + esc(c.hook) + '<br>Script: ' + esc(c.script) + '</p>').join('');
  h += '<h3>Retention messages</h3>' + (r.retention || []).map((m) => '<p><b>' + esc(m.flow) + '</b> via ' + esc(m.channel) + ': ' + esc(m.copy) + '</p>').join('');
  return h;
}
function shell(title, lead, body) {
  const c = lead.contact || {};
  return '<div style="font-family:Arial,sans-serif;max-width:720px;color:#1d1633"><h2 style="margin:0 0 6px">' + esc(title) + '</h2><p style="margin:0 0 12px">' + esc(c.name) + ' · ' + esc(c.brand) + '<br>' + esc(c.phone) + ' · ' + esc(c.email) + '<br>Path: ' + esc(lead.path) + ' · Score: ' + esc(lead.score) + '/100 · Qualified: ' + (lead.qualified ? 'yes' : 'no') + '<br>Website: ' + esc((lead.answers || {}).site || 'none') + ' · Instagram: ' + esc((lead.answers || {}).insta || 'none') + '</p>' + body + '<p style="margin-top:16px"><a href="' + esc(link(lead)) + '">Open this person\'s strategy</a></p></div>';
}

// Emails to the Emveto team, so every set of answers and every strategy is also in the inbox.
async function teamScored(lead) {
  if (!teamTo()) return { skipped: 'TEAM_EMAIL not set' };
  return sendMail({ to: teamTo(), subject: 'New score: ' + lead.contact.brand + ' (' + lead.score + '/100, ' + lead.path + ')', html: shell('New lead got a score', lead, '<h3>Their answers</h3>' + qaTable(lead)) });
}
async function teamStrategy(lead, deepText) {
  if (!teamTo()) return { skipped: 'TEAM_EMAIL not set' };
  const deep = deepText ? '<h2>Personalised audit, competitor research and retention plan</h2><pre style="white-space:pre-wrap;font-family:inherit">' + esc(deepText) + '</pre>' : '';
  return sendMail({ to: teamTo(), subject: (deepText ? 'AUDIT READY: ' : 'PAID: ') + lead.contact.brand + ' strategy shared (' + lead.path + ')', html: shell('Paid. Strategy shared with the customer', lead, '<h3>Their answers</h3>' + qaTable(lead) + '<h2>Strategy written for them</h2>' + reportHtml(lead.report) + deep) });
}
async function teamIntent(lead) {
  if (!teamTo()) return { skipped: 'TEAM_EMAIL not set' };
  return sendMail({ to: teamTo(), subject: 'WANTS A CALL: ' + lead.contact.brand + ' (' + lead.contact.phone + ')', html: shell('Asked to book a strategy call', lead, '<p>They clicked <b>Book A Free Growth Strategy With An Expert</b>. Reach out on WhatsApp now.</p><h3>Their answers</h3>' + qaTable(lead)) });
}
module.exports = { teamScored, teamStrategy, teamIntent, qaTable, reportHtml, link };
