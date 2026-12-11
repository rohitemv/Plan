'use strict';
const U = require('../lib/util');

// Lets someone who clicks a reminder link continue where they stopped (form or score screen).
// Paid people use /api/report. Only the owner of the secret token can read this.
module.exports = async (req, res) => {
  if (req.method !== 'GET') return U.send(res, 405, { error: 'GET only' });
  if (U.limited(req, 'resume', 60, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  const t = (new URL(req.url, 'http://x').searchParams.get('token') || '').slice(0, 64);
  try {
    const lead = t ? await U.getLeadByToken(t) : null;
    if (!lead) return U.send(res, 404, { error: 'Unknown link' });
    if (lead.status === 'paid') return U.send(res, 200, { status: 'paid' });
    U.send(res, 200, { status: lead.status, path: lead.path, score: lead.score, answers: lead.answers, contact: lead.contact });
  } catch (e) { console.error('resume', e.message); U.send(res, 500, { error: 'try again' }); }
};
