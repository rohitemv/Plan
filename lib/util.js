'use strict';
const crypto = require('crypto');

const env = (k, d) => (process.env[k] !== undefined && process.env[k] !== '' ? process.env[k] : d);

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readRaw(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let n = 0;
    req.on('data', (c) => {
      n += c.length;
      if (n > limit) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJson(req, limit) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const raw = typeof req.body === 'string' ? req.body : await readRaw(req, limit);
  try { return JSON.parse(raw || '{}'); } catch (e) { throw Object.assign(new Error('bad json'), { code: 400 }); }
}

// Best-effort limiter. Serverless instances do not share memory, so this only slows a single hot instance.
const hits = new Map();
function limited(req, key, max, windowMs) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const k = key + ':' + ip, now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const newToken = () => crypto.randomBytes(18).toString('base64url');
const newOrderId = () => 'BG' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(3).toString('hex').toUpperCase();

// ---- Supabase through its REST API (no SDK, service role key stays on the server) ----
async function sb(method, path, body, extra) {
  const url = env('SUPABASE_URL');
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Supabase is not configured');
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/' + path, {
    method,
    headers: Object.assign({ apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' }, key.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + key }, extra || {}), // new-style sb_secret_ keys go in apikey only; legacy JWT keys also need Bearer
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + t.slice(0, 300));
  return t ? JSON.parse(t) : null;
}
const q = encodeURIComponent;
const getLeadByToken = async (token) => (await sb('GET', 'leads?token=eq.' + q(token) + '&limit=1'))[0] || null;
const getLeadByOrder = async (oid) => (await sb('GET', 'leads?order_id=eq.' + q(oid) + '&limit=1'))[0] || null;
const patchLead = async (id, patch) => (await sb('PATCH', 'leads?id=eq.' + q(id), patch))[0];

// ---- Phone split for Interakt ----
function splitPhone(raw) {
  const d = String(raw || '').replace(/[^\d]/g, '');
  const codes = ['971', '91', '44', '61', '1'];
  for (const c of codes) if (d.startsWith(c) && d.length - c.length >= 7) return { countryCode: '+' + c, phoneNumber: d.slice(c.length) };
  return { countryCode: '+91', phoneNumber: d.slice(-10) };
}

module.exports = { env, send, readRaw, readJson, limited, sha256, newToken, newOrderId, sb, getLeadByToken, getLeadByOrder, patchLead, splitPhone };
