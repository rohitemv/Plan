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

const DASH = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quiz funnel dashboard</title>
<style>
:root{--ink:#1a1033;--mute:#6b6480;--line:#e6e0f7;--bg:#faf8ff;--card:#fff;--p:#5b2be0;--p2:#ddd2fb;--amber:#a15c00;--amberbg:#fff4e0;--red:#b42318;--redbg:#fdecea;--ok:#17803d}
*{box-sizing:border-box}body{margin:0;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:var(--bg)}
.w{max-width:1040px;margin:0 auto;padding:20px 16px 60px}h1{font-size:22px;margin:0 0 4px}.sub{color:var(--mute);margin:0 0 16px;max-width:70ch}
.bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:14px 0 18px}.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}
.seg button{border:0;background:#fff;padding:9px 14px;font:inherit;cursor:pointer;color:var(--ink)}.seg button[aria-pressed=true]{background:var(--p);color:#fff}
select,input[type=date]{font:inherit;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);max-width:100%}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:10px;margin-bottom:22px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.tile .k{font-size:12.5px;color:var(--mute)}.tile .v{font-size:26px;font-weight:700;line-height:1.15;margin-top:2px}.tile .s{font-size:12.5px;color:var(--mute)}
h2{font-size:16px;margin:26px 0 4px}.n{color:var(--mute);font-size:13.5px;margin:0 0 10px;max-width:75ch}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px 14px}
.row{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,2fr) 128px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}.row:last-child{border:0}
.lab{font-size:14px;overflow-wrap:anywhere}.trk{background:#f1ecff;border-radius:6px;height:18px;position:relative}.fill{background:var(--p);height:100%;border-radius:6px;min-width:2px}
.num{text-align:right;font-variant-numeric:tabular-nums;font-size:14px}.num b{display:block}.num span{font-size:12.5px}
.drop{display:inline-block;border-radius:6px;padding:0 6px;font-size:12px;font-weight:600}.d1{background:var(--amberbg);color:var(--amber)}.d2{background:var(--redbg);color:var(--red)}.ok{color:var(--ok)}
.worst{display:grid;gap:8px;margin:8px 0 0;padding:0;list-style:none}.worst li{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap}
details{margin-top:26px}summary{cursor:pointer;font-weight:600}table{border-collapse:collapse;width:100%;margin-top:8px;font-size:13.5px}td,th{border-bottom:1px solid var(--line);padding:6px 8px;text-align:right}td:first-child,th:first-child{text-align:left}th{background:#f4f0ff}
.empty{padding:22px;color:var(--mute)}
@media(max-width:640px){.row{grid-template-columns:1fr;gap:4px}.num{text-align:left}.num b{display:inline;margin-right:8px}}
</style></head><body><div class="w">
<h1>Quiz funnel dashboard</h1><p class="sub">Unique visitors who reached each screen. Dates are in India time. Counts are anonymous browser sessions, so one person on two devices counts twice. The bars show the share of people who reached the first screen of that group.</p>
<div class="bar"><div class="seg" role="group" aria-label="Date range"><button data-p="today" aria-pressed="false">Today</button><button data-p="yest" aria-pressed="false">Yesterday</button><button data-p="7" aria-pressed="false">7 days</button><button data-p="30" aria-pressed="false">30 days</button><button data-p="all" aria-pressed="true">All time</button></div>
<label>From <input type="date" id="df" aria-label="From date"></label><label>To <input type="date" id="dt" aria-label="To date"></label>
<label>Screens for <select id="path" aria-label="Path"></select></label></div><p class="n" id="rg"></p><p class="n" id="nt"></p>
<div class="tiles" id="tiles"></div>
<h2>Whole journey</h2><p class="n">From opening the site to paying. "Of visitors" is against everyone who opened the site.</p><div class="card" id="journey"></div>
<h2>Where people leave, question by question</h2><p class="n" id="qn"></p><div class="card" id="qs"></div>
<h2>Biggest drop-offs in this view</h2><ul class="worst" id="worst"></ul>
<details><summary>Show the numbers as a table</summary><div id="tbl"></div></details>
</div>
<script>
var DAYS=__ROWS__,QN=__QN__,NAMES=__NAMES__,TODAY='__TODAY__',TRUNC=__TRUNC__;
var ROWS=[],path='',from='',to='';
function key(){return 'sessions'}
function addDays(d,n){var x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function recompute(){var m={};DAYS.forEach(function(d){if((from&&d[0]<from)||(to&&d[0]>to))return;var k=d[1]+'|'+d[2],o=m[k]||(m[k]={path:d[1],step:d[2],idx:d[3],sessions:0});o.sessions+=d[4];if(d[3]<o.idx)o.idx=d[3]});ROWS=Object.keys(m).map(function(k){return m[k]})}
function get(p,step){var n=0;ROWS.forEach(function(r){if((p===null||(r.path||'')===p)&&r.step===step)n+=r[key()]});return n}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lbl(r){if(NAMES[r.step])return NAMES[r.step];if(r.step.indexOf('q:')===0)return 'Q'+(r.idx+1)+'. '+(QN[r.step.slice(2)]||r.step.slice(2));return r.step}
function firstQ(){var best=null;ROWS.forEach(function(r){if((r.path||'')===''&&r.step.indexOf('q:')===0&&r.idx===0&&(best===null||r[key()]>best))best=r[key()]});return best||0}
function secondQ(){var best=0;ROWS.forEach(function(r){if((r.path||'')===''&&r.step.indexOf('q:')===0&&r.idx===1&&r[key()]>best)best=r[key()]});return best}
function pct(a,b){return b?Math.round(a/b*100):0}
function dropTag(lost){if(lost==null)return '';var t=lost>=30?'d2':lost>=15?'d1':'';return t?'<span class="drop '+t+'" title="Share lost since the previous screen">▼ '+lost+'% left</span>':'<span class="ok" title="Share lost since the previous screen">'+lost+'% left</span>'}
function bars(items,top,word){word=word||'of first';return items.map(function(it,i){var prev=i?items[i-1].n:null,lost=prev?Math.max(0,100-pct(it.n,prev)):null;
 return '<div class="row" title="'+esc(it.l)+': '+it.n+' visitors"><div class="lab">'+esc(it.l)+'</div><div class="trk" aria-hidden="true"><div class="fill" style="width:'+Math.max(top?pct(it.n,top):0,it.n?1:0)+'%"></div></div><div class="num"><b>'+it.n+'</b><span>'+(top?pct(it.n,top)+'% '+word+(lost==null?'':' · '):'')+dropTag(lost)+'</span></div></div>'}).join('')}
function render(){
 recompute();document.getElementById('nt').textContent=(!from||from<'2026-12-23'?'Visits and question 1 were not recorded before 22 Dec 2026, so for earlier days the visit and start counts are taken from the number who reached question 2. ':'')+'Each step counts people active on the chosen dates, so someone who comes back later through a saved link can appear in later steps without a visit on the same day.';document.getElementById('rg').textContent=(from||to?'Showing '+(from||'the start')+' to '+(to||'today'):'Showing all time')+(TRUNC?'. Only the most recent records could be read, so older days may be incomplete.':'');
 var q1=firstQ(),q2=secondQ(),started=Math.max(q1,q2),land=Math.max(get('', 'landing'),started),steps=[['Opened the site',land],['Started the quiz',started],['Reached the contact form',get(null,'contact')],['Saw their score',get(null,'result')],['Saw the price',get(null,'evt:paywall_view')],['Opened checkout',get(null,'checkout')],['Paid',get(null,'evt:payment_success')]];
 document.getElementById('tiles').innerHTML=steps.map(function(s){return '<div class="tile"><div class="k">'+s[0]+'</div><div class="v">'+s[1]+'</div><div class="s">'+(s[0]==='Opened the site'?'visitors':pct(s[1],land)+'% of visitors')+'</div></div>'}).join('');
 document.getElementById('journey').innerHTML=land?bars(steps.map(function(s){return {l:s[0],n:s[1]}}),land,'of visitors'):'<div class="empty">No visits recorded in this range yet.</div>';
 var list=ROWS.filter(function(r){return (r.path||'')===path&&r.step.indexOf('evt:')!==0}).sort(function(a,b){return a.idx-b.idx||b[key()]-a[key()]}).map(function(r){return {l:lbl(r),n:r[key()],idx:r.idx,step:r.step}});
 var evs=ROWS.filter(function(r){return (r.path||'')===path&&r.step.indexOf('evt:')===0});
 document.getElementById('qn').textContent=path===''?'Screens everyone sees before their path is known (the first questions).':'Screens for the path "'+path+'". Visitors join this path after the first few questions.';
 document.getElementById('qs').innerHTML=list.length&&list[0].n?bars(list,list[0].n):'<div class="empty">No data for this view yet.</div>';
 var w=[];list.forEach(function(it,i){if(!i||!list[i-1].n)return;var lost=list[i-1].n-it.n;if(lost>0)w.push({from:list[i-1].l,to:it.l,lost:lost,p:Math.round(lost/list[i-1].n*100)})});
 w.sort(function(a,b){return b.p-a.p});
 document.getElementById('worst').innerHTML=w.slice(0,5).map(function(x){return '<li><span>Between <b>'+esc(x.from)+'</b> and <b>'+esc(x.to)+'</b></span><span><b>'+x.p+'%</b> left ('+x.lost+' visitors)</span></li>'}).join('')||'<li>Nothing to rank yet.</li>';
 var t='<table><tr><th>Screen</th><th>Visitors</th></tr>'+list.map(function(i){return '<tr><td>'+esc(i.l)+'</td><td>'+i.n+'</td></tr>'}).join('')+evs.map(function(r){return '<tr><td>'+esc(lbl(r))+'</td><td>'+r[key()]+'</td></tr>'}).join('')+'</table>';
 document.getElementById('tbl').innerHTML=t}
var ps={};DAYS.forEach(function(r){ps[r[1]||'']=1});var sel=document.getElementById('path');
Object.keys(ps).sort(function(a,b){return a===''?-1:b===''?1:a.localeCompare(b)}).forEach(function(p){var o=document.createElement('option');o.value=p;o.textContent=p===''?'Before the path is known':'Path: '+p;sel.appendChild(o)});
sel.onchange=function(){path=sel.value;render()};
var df=document.getElementById('df'),dt=document.getElementById('dt');
function press(p){document.querySelectorAll('.seg button').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.p===p))})}
function setRange(f,t,p){from=f;to=t;df.value=f;dt.value=t;press(p);render()}
document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){var p=b.dataset.p;
 if(p==='all')setRange('','','all');else if(p==='today')setRange(TODAY,TODAY,p);else if(p==='yest'){var y=addDays(TODAY,-1);setRange(y,y,p)}else setRange(addDays(TODAY,-(+p-1)),TODAY,p)}});
df.onchange=dt.onchange=function(){from=df.value;to=dt.value;press('');render()};
render();
</script></body></html>`;

async function funnel(req, res) {
  const key = String(U.env('ADMIN_KEY') || '').trim();
  let given = String(req.headers['x-admin-key'] || '');
  if (!given && req.query && req.query.key) given = String(req.query.key);
  if (!given) { try { given = new URL(req.url, 'http://x').searchParams.get('key') || ''; } catch (e) { /* ignore */ } }
  given = given.trim();
  const ok = key && given.length === key.length && require('crypto').timingSafeEqual(Buffer.from(given), Buffer.from(key));
  if (!ok) return U.send(res, 401, { error: 'unauthorised', reason: !key ? 'ADMIN_KEY is not set on the server (add it in Vercel and redeploy)' : !given ? 'no key reached the server in the link' : 'the key in the link does not match the ADMIN_KEY on the server' });
  // Read the raw anonymous step records, newest first, and count distinct visitors per day (India time), path and screen.
  const PAGE = 1000, MAX = 60000; let raw = [], trunc = false;
  try {
    for (let off = 0; off < MAX; off += PAGE) {
      const part = await U.sb('GET', 'quiz_steps?select=created_at,sid,step,idx,path&order=id.desc', undefined, { Range: off + '-' + (off + PAGE - 1), 'Range-Unit': 'items' });
      raw = raw.concat(part || []);
      if (!part || part.length < PAGE) break;
      if (off + PAGE >= MAX) trunc = true;
    }
  } catch (e) { return U.send(res, 500, { error: e.message }); }
  const day = (t) => new Date(new Date(t).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const m = {};
  raw.forEach((r) => { const k = day(r.created_at) + '|' + (r.path || '') + '|' + r.step; const o = m[k] || (m[k] = { d: day(r.created_at), p: r.path || '', s: r.step, i: r.idx, sids: new Set() }); o.sids.add(r.sid); if (r.idx < o.i) o.i = r.idx; });
  const days = Object.keys(m).map((k) => [m[k].d, m[k].p, m[k].s, m[k].i, m[k].sids.size]);
  const j = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  const html = DASH.replace('__ROWS__', () => j(days)).replace('__QN__', () => j(QN)).replace('__NAMES__', () => j(NAMES)).replace('__TODAY__', day(Date.now())).replace('__TRUNC__', trunc ? 'true' : 'false');
  res.statusCode = 200; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(html);
}

module.exports = { beacon, funnel };
