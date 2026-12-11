'use strict';
// Reads a customer's public store: home page, one collection, one product and the cart page,
// and turns each into plain-text signals for the audit. Public pages only, same host only, same SSRF guard as generate.js.
const dns = require('dns').promises;
const { isPrivateIp, toUrl } = require('./generate');

async function getHtml(input, hops = 0) {
  const u = toUrl(input);
  if (!u) return { ok: false, reason: 'not a public website address' };
  try {
    const addrs = await dns.lookup(u.hostname, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) return { ok: false, reason: 'address not allowed' };
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 7000);
    const r = await fetch(u.href, { redirect: 'manual', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BrandGrowthBot/1.0; +report generation)', Accept: 'text/html' } });
    clearTimeout(timer);
    if (r.status >= 300 && r.status < 400 && hops < 3) {
      const loc = r.headers.get('location');
      const next = loc ? toUrl(new URL(loc, u.href).href) : null;
      if (next && next.hostname.replace(/^www\./, '') === u.hostname.replace(/^www\./, '')) return getHtml(next.href, hops + 1);
      return { ok: false, reason: 'redirected elsewhere' };
    }
    if (!r.ok) return { ok: false, reason: 'HTTP ' + r.status };
    return { ok: true, url: u.href, html: (await r.text()).slice(0, 500000) };
  } catch (e) { return { ok: false, reason: e && e.name === 'AbortError' ? 'timed out' : 'could not load' }; }
}

const strip = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;|&#\d+;|&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const has = (h, re) => re.test(h);

// Things a CRO review looks for, taken only from what the page actually contains.
function signals(html) {
  const h = html, low = html.toLowerCase();
  const jsonld = [...h.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(' ');
  const rating = (jsonld.match(/"ratingValue"\s*:\s*"?([\d.]+)/) || [])[1];
  const rcount = (jsonld.match(/"(?:reviewCount|ratingCount)"\s*:\s*"?(\d+)/) || [])[1];
  const price = (jsonld.match(/"price"\s*:\s*"?([\d.,]+)/) || [])[1];
  const imgs = (h.match(/<img\b/gi) || []).length, noAlt = (h.match(/<img\b(?![^>]*\balt=["'][^"']+["'])[^>]*>/gi) || []).length;
  const reviewApp = (low.match(/judge\.me|jdgm|loox|yotpo|stamped\.io|okendo|trustpilot|reviews\.io|ali-?reviews|junip|fera\.ai|rivyo/) || [])[0];
  const pay = [];
  ['razorpay', 'gokwik', 'shiprocket', 'snapmint', 'simpl', 'paytm', 'phonepe', 'klarna', 'afterpay', 'paypal', 'shop pay', 'apple pay', 'google pay', 'affirm'].forEach((k) => { if (low.includes(k)) pay.push(k); });
  return {
    shopify: /cdn\.shopify\.com|shopify\.theme|myshopify\.com/i.test(h),
    title: ((h.match(/<title[^>]*>([^<]{0,200})/i) || [])[1] || '').trim(),
    metaDescription: !!(h.match(/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}/i)),
    viewport: /<meta[^>]+name=["']viewport["']/i.test(h),
    h1: [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].slice(0, 3).map((m) => strip(m[1]).slice(0, 120)),
    images: imgs, imagesMissingAlt: noAlt, video: /<video\b|youtube\.com\/embed|player\.vimeo|youtu\.be/i.test(h),
    reviewApp: reviewApp || null, ratingInMarkup: rating || null, reviewCountInMarkup: rcount || null,
    priceInMarkup: price || null,
    codMentioned: /cash on delivery|\bcod\b/i.test(h), freeShippingMentioned: /free shipping|free delivery/i.test(h), returnsMentioned: /return|refund|exchange/i.test(h),
    discountMentioned: /\d+\s?% off|save \d+|use code|coupon|flat \d+/i.test(h),
    bundleOrUpsellWords: (low.match(/frequently bought|bundle|buy \d+ get|buy more|you may also like|complete the look|add on|add-on|combo|pair with/g) || []).slice(0, 4),
    subscribeWords: /subscribe & save|subscribe and save|subscription/i.test(h),
    paymentOrWalletHints: pay.slice(0, 6),
    whatsappLink: /wa\.me|api\.whatsapp\.com|whatsapp/i.test(h),
    chatWidget: /tidio|gorgias|zendesk|intercom|crisp\.chat|tawk\.to|gupshup|wati/i.test(h),
    emailCapture: /newsletter|subscribe to|join our|get \d+% off your first|sign up for/i.test(h),
    sizeGuideOrFaq: { sizeGuide: /size chart|size guide/i.test(h), faq: /faq|frequently asked/i.test(h), accordion: /<details\b|accordion/i.test(h) },
    stickyAddToCartHint: /sticky[^"']{0,40}(add|cart|atc)|(add|cart|atc)[^"']{0,40}sticky/i.test(low),
    announcementBar: /announcement|top-bar|topbar|promo-bar/i.test(h),
    scripts: (h.match(/<script\b/gi) || []).length, htmlKb: Math.round(h.length / 1024),
    searchBox: /type=["']search["']|name=["']q["']/i.test(h),
    trustBadges: /secure|100% authentic|money[- ]back|guarantee|certified/i.test(h),
  };
}

function pickLinks(html, base) {
  const out = { collection: null, product: null };
  const abs = (p) => { try { return new URL(p, base).href; } catch (e) { return null; } };
  const col = [...html.matchAll(/href=["']([^"'#?]*\/collections\/(?!all\b)[a-z0-9-]+)["']/gi)].map((m) => m[1]);
  const pro = [...html.matchAll(/href=["']([^"'#?]*\/products\/[a-z0-9-]+)["']/gi)].map((m) => m[1]);
  if (col.length) out.collection = abs(col[0]); if (pro.length) out.product = abs(pro[0]);
  if (!out.collection) { const g = [...html.matchAll(/href=["']([^"'#?]*\/(?:shop|collection|category|categories|store)\/?[a-z0-9-]*)["']/gi)].map((m) => m[1]); if (g.length) out.collection = abs(g[0]); }
  if (!out.product) { const g = [...html.matchAll(/href=["']([^"'#?]*\/(?:product|p|item)\/[a-z0-9-]+)["']/gi)].map((m) => m[1]); if (g.length) out.product = abs(g[0]); }
  return out;
}

// Find a collection and a product when the home page does not link to them in plain HTML
// (themes that build menus with JavaScript). Uses the store's own public listing files only.
const unesc = (h) => h.replace(/\\\//g, '/');
async function discover(origin) {
  const out = { collection: null, product: null, why: [] };
  const [pj, cj, sm] = await Promise.all([getHtml(origin + '/products.json?limit=3'), getHtml(origin + '/collections.json?limit=4'), getHtml(origin + '/sitemap.xml')]);
  if (pj.ok) { try { const p = JSON.parse(pj.html).products || []; if (p[0] && p[0].handle) out.product = origin + '/products/' + p[0].handle; } catch (e) {} } else out.why.push('products list: ' + pj.reason);
  if (cj.ok) { try { const c = (JSON.parse(cj.html).collections || []).filter((x) => x.handle && x.handle !== 'all' && x.handle !== 'frontpage'); if (c[0]) out.collection = origin + '/collections/' + c[0].handle; } catch (e) {} } else out.why.push('collections list: ' + cj.reason);
  if ((!out.product || !out.collection) && sm.ok) {
    const locs = [...sm.html.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
    const pick = (re) => locs.find((l) => re.test(l));
    if (!out.product) { const direct = pick(/\/products\/[a-z0-9-]+\/?$/i); if (direct) out.product = direct; else { const sub = pick(/sitemap_products/i); if (sub) { const g = await getHtml(sub); if (g.ok) { const m = g.html.match(/<loc>\s*([^<\s]+\/products\/[^<\s]+)\s*<\/loc>/i); if (m) out.product = m[1]; } } } }
    if (!out.collection) { const direct = pick(/\/collections\/(?!all\b)[a-z0-9-]+\/?$/i); if (direct) out.collection = direct; else { const sub = pick(/sitemap_collections/i); if (sub) { const g = await getHtml(sub); if (g.ok) { const m = g.html.match(/<loc>\s*([^<\s]+\/collections\/(?!all\b)[^<\s]+)\s*<\/loc>/i); if (m) out.collection = m[1]; } } } }
  } else if (!sm.ok) out.why.push('sitemap: ' + sm.reason);
  return out;
}

// Links the customer pasted (same site only). A /products/ link is the product page, a /collections/ link the collection.
function givenLinks(site, text) {
  const out = { product: null, collection: null };
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return ''; } };
  const base = toUrl(site); if (!base) return out;
  const bh = host(base.href);
  const found = String(text || '').match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s,;"'<>]*)?/gi) || [];
  const rest = [];
  found.slice(0, 4).forEach((f) => {
    const u = toUrl(f); if (!u || host(u.href) !== bh) return;
    if (/\/products?\/|\/p\//i.test(u.pathname)) { if (!out.product) out.product = u.href; }
    else if (/\/collections?\/|\/category\/|\/shop\//i.test(u.pathname)) { if (!out.collection) out.collection = u.href; }
    else if (u.pathname.length > 1) rest.push(u.href);
  });
  if (!out.product && rest.length) out.product = rest.shift();
  if (!out.collection && rest.length) out.collection = rest.shift();
  return out;
}

async function crawlStore(site, pasted) {
  const home = await getHtml(site);
  const res = { home: null, collection: null, product: null, cart: null, notes: [] };
  if (!home.ok) { res.notes.push('Home page not readable: ' + home.reason); return res; }
  const origin = new URL(home.url).origin;
  const page = (g) => ({ ok: true, url: g.url, signals: signals(g.html), text: strip(g.html).slice(0, 3200) });
  res.home = page(home);
  let links = pickLinks(unesc(home.html), origin + '/');
  const gv = givenLinks(site, pasted);
  if (gv.product) links.product = gv.product;
  if (gv.collection) links.collection = gv.collection;
  let colPage = null;
  if (links.collection) { const g = await getHtml(links.collection); if (g.ok) { colPage = g; res.collection = page(g); if (!links.product) links.product = pickLinks(g.html, origin + '/').product; } }
  if (!res.collection && res.home.signals.shopify) { const g = await getHtml(origin + '/collections/all'); if (g.ok) { colPage = g; res.collection = page(g); if (!links.product) links.product = pickLinks(g.html, origin + '/').product; } }
  if (!colPage || !links.product) {
    const dsc = await discover(origin);
    if (!colPage && dsc.collection) { const g = await getHtml(dsc.collection); if (g.ok) { colPage = g; res.collection = page(g); } else res.notes.push('Collection page not readable: ' + g.reason); }
    if (!links.product && dsc.product) links.product = dsc.product;
    if (!res.collection && !dsc.collection) res.notes.push('Could not find a collection link (' + (dsc.why.join('; ') || 'none listed') + ').');
    if (!links.product && !dsc.product) res.notes.push('Could not find a product link (' + (dsc.why.join('; ') || 'none listed') + ').');
  }
  const [pg, cg] = await Promise.all([links.product ? getHtml(links.product) : Promise.resolve(null), getHtml(origin + '/cart')]);
  if (pg && pg.ok) res.product = page(pg); else if (pg) res.notes.push('Product page not readable: ' + pg.reason);
  if (cg.ok) res.cart = page(cg); else res.notes.push('Cart page not readable: ' + cg.reason);
  if (!res.collection || !res.product) console.error('crawl gaps for', origin, JSON.stringify(res.notes).slice(0, 400));
  res.shopify = res.home.signals.shopify;
  return res;
}

module.exports = { crawlStore, givenLinks, signals, pickLinks, strip };
