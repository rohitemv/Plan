'use strict';
const U = require('../lib/util');
const { runDue } = require('../lib/flows');

// Run every 5 to 10 minutes. Vercel Cron sends "Authorization: Bearer <CRON_SECRET>" itself.
// On a plan without frequent crons, use any scheduler (for example cron-job.org) to call it with ?key=<CRON_SECRET>.
module.exports = async (req, res) => {
  const secret = U.env('CRON_SECRET');
  const url = new URL(req.url, 'http://x');
  const given = (req.headers.authorization || '').replace(/^Bearer /, '') || url.searchParams.get('key') || '';
  if (!secret || given.length !== secret.length || !require('crypto').timingSafeEqual(Buffer.from(given), Buffer.from(secret))) return U.send(res, 401, { error: 'unauthorised' });
  try { U.send(res, 200, await runDue()); } catch (e) { console.error('cron', e.message); U.send(res, 500, { error: 'failed' }); }
};
