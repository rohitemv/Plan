'use strict';
const U = require('../lib/util');

// Anonymous quiz step beacon: { sid, step, idx, path }. No personal data is stored, only which screen a random session id reached.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return U.send(res, 405, { error: 'POST only' });
  if (U.limited(req, 'track', 400, 10 * 60 * 1000)) return U.send(res, 429, { error: 'Too many requests' });
  let b;
  try { b = await U.readJson(req, 1024); } catch (e) { return U.send(res, e.code || 400, { error: e.message }); }
  const sid = String(b.sid || ''), step = String(b.step || ''), idx = parseInt(b.idx, 10);
  const path = b.path == null ? null : String(b.path);
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(sid) || !/^[a-z]{1,12}(:[A-Za-z0-9_]{1,30})?$/.test(step) || !(idx >= -1 && idx <= 999) || (path && !/^[a-z0-9-]{1,20}$/.test(path))) return U.send(res, 400, { error: 'bad input' });
  try { await U.sb('POST', 'quiz_steps', { sid, step, idx, path }, { Prefer: 'return=minimal' }); } catch (e) { console.error('track', e.message); }
  U.send(res, 200, { ok: true });
};
