/* ---------- live mode: replaces the prototype's mock capture and checkout ---------- */
var CFG={pixelId:'',cashfreeMode:'sandbox',bookingUrl:''},AI=null,TOKEN=null,LEAD_EVT=null,TV=(function(){try{return new URLSearchParams(location.search).get('tv')||''}catch(e){return ''}})();
sample=function(){return ''};

function getCookie(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
function utm(){var o={},p=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){if(p.get(k))o[k]=p.get(k)});return o}
function tracking(){return {fbp:getCookie('_fbp'),fbc:getCookie('_fbc'),url:location.href.split('#')[0],utm:utm()}}
function api(path,opt){return fetch(path,opt).then(function(r){return r.json().then(function(j){if(!r.ok){var er=new Error(j.error||'Request failed');er.suggest=j.suggest;throw er}return j})})}
function post(path,body){return api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function track(name,data,id){try{if(window.fbq)fbq('track',name,data||{},id?{eventID:id}:undefined)}catch(e){}}
window.PTOKEN_GET=function(){return PTOKEN};window.PTOKEN_SET=function(t){PTOKEN=t};
function saveToken(t){TOKEN=t;try{localStorage.setItem('bg_token',t)}catch(e){}}

function initPixel(id){
 if(!id||window.fbq)return;
 !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
 fbq('init',id);fbq('track','PageView');
}

function answerText(k){var q=Q[k];if(k==='site'||k==='insta'||k==='hero'||k==='cust')return V[k]||'Skipped';
 if(k==='comps')return L.comps&&L.comps.length?L.comps.join(', '):'Skipped';
 if(k==='web'){var w=V.web||{},p=[];if(w.bounce)p.push('Bounce '+w.bounce+'%');if(w.atc)p.push('Add-to-cart '+w.atc+'%');if(w.dur)p.push('Session '+w.dur+'s');if(w.cr)p.push('Conversion '+w.cr+'%');return p.join(', ')||'Skipped'}
 if(k==='aov')return V.aov?money(V.aov):'';
 var a=lab(k);if(V[k+'x']&&!(Q[k]&&Q[k].multi))a+=' ('+V[k+'x']+')';return a}
function qaList(){var out=[];try{order().forEach(function(k){if(k==='cap')return;var q=Q[k];out.push({q:typeof q.q==='function'?q.q():q.q,a:answerText(k)})})}catch(e){}return out}
function answersPayload(){
 var labels={};try{order().forEach(function(k){labels[k]=lab(k)})}catch(e){}
 return {qa:qaList(),site:V.site||'',insta:V.insta||'',comps:L.comps||[],labels:labels,marketLabel:mktName(),catLabel:catName(),offerLabel:V.bt===2?lab('offer'):'',raw:V};
}

/* lead capture: check the details, save a partial lead once they are valid and consented, then show the score */
var _capture=capture,PTOKEN=null,pSent=false,pTimer=null,CC=window.ContactCheck;
function trackCustom(n){try{if(window.fbq)fbq('trackCustom',n)}catch(e){}}
function showErr(m,suggest){var e=$('#err');e.textContent=m||'';if(suggest){var b=document.createElement('button');b.type='button';b.className='link';b.style.cssText='display:inline;padding:0 0 0 6px;font-weight:700';b.textContent='Use '+suggest;b.onclick=function(){$('#f4').value=suggest;e.textContent=''};e.appendChild(b)}}
function formProblem(){
 var n=$('#f1').value.trim(),b=$('#f2').value.trim(),ph=CC.checkPhone($('#f3').value),em=CC.checkEmail($('#f4').value);
 if(!n)return {m:'Please add your name.'};if(!b)return {m:'Please add your business name.'};
 if(!ph.ok)return {m:ph.error};if(!em.ok)return {m:em.error,s:em.suggest};
 return null}
/* capture step after the business questions: save name + WhatsApp straight away as a partial lead (stage quiz_partial). No email or consent yet, so nothing is sent to them. */
capPartial=function(){
 try{post('/api/partial',{stage:'quiz_partial',consent:true,token:PTOKEN||undefined,contact:{name:L.name,brand:L.brand,phone:L.phone},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
  .then(function(r){PTOKEN=r.token;saveProg(order().indexOf('cap')+1);stepBeacon('evt:quiz_partial_capture',895)}).catch(function(){})}catch(e){}};
capture=function(){
 _capture();trackCustom('QuizCompleted');
 var err=$('#err');
 if(!L.consent)err.insertAdjacentHTML('beforebegin','<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0"><input type="checkbox" id="cns" style="margin-top:3px"><span>I agree to receive my score, plan and follow-up from Emveto on WhatsApp and email. I can opt out any time.'+(LEGAL.privacy?' <a href="'+LEGAL.privacy+'" target="_blank" rel="noopener">Privacy policy</a>':'')+'</span></label>');   // normally the consent was already given at the capture step
 function consented(){var c=$('#cns');return !!L.consent||!!(c&&c.checked)}
  function maybePartial(){
  if(pSent||!consented())return;
  var n=$('#f1').value.trim(),ph=CC.checkPhone($('#f3').value),em=CC.checkEmail($('#f4').value);
  if(!n||!ph.ok||!em.ok)return;
  pSent=true;
  post('/api/partial',{consent:true,contact:{name:n,brand:$('#f2').value.trim(),phone:$('#f3').value.trim(),email:$('#f4').value.trim()},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
   .then(function(r){PTOKEN=r.token}).catch(function(){pSent=false});
 }
 ['f1','f2','f3','f4','cns'].forEach(function(id){var el=$('#'+id);if(!el)return;el.addEventListener('input',function(){clearTimeout(pTimer);pTimer=setTimeout(maybePartial,1500)});el.addEventListener('change',function(){clearTimeout(pTimer);pTimer=setTimeout(maybePartial,800)})});
 $('#f3n').addEventListener('blur',function(){var r=CC.checkPhone($('#f3').value);if($('#f3n').value.trim().length>4)showErr(r.ok?'':r.error)});
 $('#f4').addEventListener('blur',function(){var r=CC.checkEmail($('#f4').value);if($('#f4').value.trim())showErr(r.ok?'':r.error,r.suggest)});
 $('#sub').onclick=function(){
  var pr=formProblem();if(pr){showErr(pr.m,pr.s);return}
  if(!consented()){showErr('Please tick the box to continue.');return}
  L.name=$('#f1').value.trim();L.brand=$('#f2').value.trim();L.phone=$('#f3').value.trim();L.email=$('#f4').value.trim();
  var btn=$('#sub');btn.disabled=true;btn.textContent='Checking and saving...';
  post('/api/lead',{consent:true,token:PTOKEN||undefined,contact:{name:L.name,brand:L.brand,phone:L.phone,email:L.email},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
   .then(function(r){saveToken(r.token);LEAD_EVT=r.eventId;track('Lead',{},r.eventId);analyse(preview)})
   .catch(function(e){btn.disabled=false;btn.textContent='Show my score';showErr(e.message||'Could not save. Please try again.',e.suggest)});
 };
};

/* checkout: Cashfree */
function loadCashfree(){return new Promise(function(ok,no){if(window.Cashfree)return ok();var s=document.createElement('script');s.src='https://sdk.cashfree.com/js/v3/cashfree.js';s.onload=ok;s.onerror=function(){no(new Error('Could not load the payment window. Please try again.'))};document.head.appendChild(s)})}
checkout=function(){
 track('InitiateCheckout',{value:499,currency:'INR'});
 var base=Math.round(499/1.18*100)/100,gst=Math.round((499-base)*100)/100,tot=499;
 $('#sheet').innerHTML='<h3 style="margin-bottom:4px">Checkout</h3><p class="small">Secure payment by Cashfree. Your strategy unlocks as soon as the payment is confirmed.</p>'+
 '<div class="sum"><span>6-month growth strategy</span><span>₹'+base.toFixed(2)+'</span></div><div class="sum"><span>GST (18%, included)</span><span>₹'+gst.toFixed(2)+'</span></div><div class="sum t"><span>Total</span><span>₹'+tot.toFixed(2)+'</span></div>'+
 '<p class="small" style="margin:10px 0 0">You get: your personalised 6-month strategy, unlocked on this page as soon as payment is confirmed, plus a copy on WhatsApp and email.</p><div class="err" id="perr" role="alert"></div><button class="btn" id="ok" style="margin-top:14px">Pay ₹'+tot.toFixed(2)+'</button><button class="btn2" id="cx">Cancel</button>'+(legalLine(['terms','refund','privacy'])?'<p class="legal">'+legalLine(['terms','refund','privacy'])+'</p>':'');
 $('#modal').setAttribute('aria-label','Checkout');$('#modal').classList.add('on');
 $('#cx').onclick=function(){$('#modal').classList.remove('on')};
 $('#ok').onclick=function(){
  var b=$('#ok');b.disabled=true;b.textContent='Opening payment...';
  Promise.all([post('/api/create-order',{token:TOKEN}),loadCashfree()]).then(function(a){
   var o=a[0];if(o.paid){$('#modal').classList.remove('on');return waitPaid()}
   var cf=Cashfree({mode:o.mode});
   $('#modal').classList.remove('on');
   return cf.checkout({paymentSessionId:o.paymentSessionId,redirectTarget:'_modal'}).then(function(res){
    if(res&&res.error&&!res.paymentDetails){$('#modal').classList.add('on');b.disabled=false;b.textContent='Try again';$('#perr').textContent=(res.error.message||'Payment did not go through')+'. You have not been charged unless your bank confirms it.';return}
    waitPaid(o.orderId);
   });
  }).catch(function(err){b.disabled=false;b.textContent='Pay ₹'+tot.toFixed(2);$('#perr').textContent=err.message||'Could not start payment.'});
 };
};

/* after payment: wait for the server to confirm, then open the deck */
function waitPaid(orderId){
 $('#modal').classList.remove('on');
 root.hidden=false;$('#deckroot').hidden=true;
 root.innerHTML='<div class="screen load"><h2 class="q" id="lt">Confirming your payment...</h2><p class="small" id="ls">This usually takes a few seconds. Please do not close this page.</p></div>';
 var tries=0;
 (function poll(){
  api('/api/report?token='+encodeURIComponent(TOKEN)+(orderId?'&o='+encodeURIComponent(orderId):'')).then(function(r){
   if(r.status==='paid'){
    var lt=$('#lt');if(lt)lt.textContent='Building your strategy...';
    return applyReport(r,orderId);
   }
   if(++tries>45){var ls=$('#ls');if(ls)ls.innerHTML='We have not received confirmation yet. If money was deducted, your strategy will unlock on this link within a few minutes: <a href="'+esc(location.pathname+'?t='+TOKEN)+'">open it again</a>. Message us on WhatsApp if it does not.';return}
   setTimeout(poll,2000);
  }).catch(function(){if(++tries>45)return;setTimeout(poll,3000)});
 })();
}
function applyReport(r,orderId){
 var a=r.answers||{};V=a.raw||{};
 L.name=r.contact.name;L.brand=r.contact.brand;L.phone=r.contact.phone;L.email=r.contact.email;L.comps=a.comps||[];
 AI=r.ai||null;st.paid=true;DEEP={cro:{s:'wait'},intel:{s:'wait'},ret:{s:'wait'}};loadDeep(r.parts);st.deadline=r.deadline?new Date(r.deadline).getTime():Date.now()+72*3600*1000;
 if(orderId){track('Purchase',{value:499,currency:'INR'},orderId);stepBeacon('evt:payment_success',930)}
 openDeck();
 if(r.teamPreview)root.insertAdjacentHTML('afterbegin','<div class="qnote" style="margin:10px"><b>Team preview.</b> This person has not paid yet. This is the strategy they will get after paying. Nothing here is sent to them.</div>');
}

/* AI-written sections, shown only when the report is ready */
function aiBox(title,inner){return '<div class="ai"><h3>'+title+'</h3>'+inner+'</div>'}
function aiUnavailable(){return AI?'':call('Your personalised notes are still being finalised. Refresh this page in a minute.',true)}
var _pComp=pComp;pComp=function(){
 var h=_pComp();if(!AI)return h+aiUnavailable();
 var rows=AI.competitors.map(function(c){return [ '<b>'+esc(c.name)+'</b>'+(c.seen?'':'<br><span class="mini">website not readable</span>'),esc(c.positioning),esc(c.offer),esc(c.proof),esc(c.how_to_differ)]});
 var own=AI.site;
 return h+aiBox('How you and your competitors position',
  '<p><b>Your positioning:</b> '+esc(own.positioning)+'</p><p><b>Your offer:</b> '+esc(own.offer)+'</p>'+
  (own.proof_seen.length?'<p><b>Proof you already show:</b></p>'+lis(own.proof_seen.map(esc)):'')+(own.proof_missing.length?'<p><b>Proof to add:</b></p>'+lis(own.proof_missing.map(esc)):'')+
  (rows.length?tbl(['Competitor','Positioning','Offer','Proof','How to stand apart'],rows):''))};
var _pFocus=pFocus;pFocus=function(){
 var h=_pFocus();if(!AI)return h;
 return h+aiBox('Groups and hooks for your business',tbl(['Group','Why them','Hooks to test'],AI.groups.map(function(g){return ['<b>'+esc(g.name)+'</b>',esc(g.why),lis(g.hooks.map(esc))]})))};
var _pPillars=pPillars;pPillars=function(){
 var h=_pPillars();if(!AI)return h;
 return h+aiBox('Concepts written for you',tbl(['Concept','Group','Stage','Format','Hook','Script'],AI.concepts.map(function(c){return ['<b>'+esc(c.name)+'</b>',esc(c.group),esc(c.stage),esc(c.format),esc(c.hook),esc(c.script)]})))};
var _pRet=pRet;pRet=function(){
 var h=_pRet();if(!AI)return h;
 return h+aiBox('Message drafts',tbl(['Flow','Channel','Draft'],AI.retention.map(function(m){return [esc(m.flow),esc(m.channel),esc(m.copy)]}))+'<p class="small">WhatsApp marketing messages need opt-in and an approved template before sending.</p>')};

/* ---------- personalised parts: audit, competitor research, retention ---------- */
var DEEP={cro:{s:'wait'},intel:{s:'wait'},ret:{s:'wait'}};
function aovLow(){return isD2C()&&V.aov>0&&V.aov<(IN()?3000:40)}
function firstHero(){var h=heroList();return h[0]||''}
function forYou(extra){
 var hl=heroList(),h=hl.length?'Built around <b>'+esc(hl.join(', '))+'</b>':'Built around your '+esc(catName())+' offer';
 if(V.cust)h+=' and your best customer: <i>'+esc(V.cust)+'</i>';
 return call('<b>For '+esc(L.brand)+':</b> '+h+'. '+(extra||''))}
function loadingBox(t){return '<div class="call"><b>'+t+'</b><br><span class="small">This takes about a minute. The page fills in by itself, so you can read the other tabs meanwhile.</span></div>'}
function failBox(){return call('We could not finish this part automatically. Our team has been told and will send it to you on WhatsApp.',true)}
function bl(t,a,c){return '<div class="dcard"><h4>'+t+'</h4>'+(a&&a.length?lis(a.map(esc)):'<p class="small">Nothing to report.</p>')+'</div>'}
function pageBlock(k,t,p){
 var h='<h3>'+t+'</h3>';
 if(!p)return h+'<p class="small">Not available.</p>';
 if(!p.seen)return h+'<div class="dcard"><p class="small" style="margin:0 0 6px">'+(k==='cart'?'A cart opens empty, so we judge only what a shopper can see.':'We could not read this page automatically.')+' These are checks to run, not findings:</p>'+(p.actionables&&p.actionables.length?lis(p.actionables.slice(0,4).map(esc)):'<p class="small">Nothing to report.</p>')+'</div>';
 return h+'<div class="g3">'+bl('Observation',p.observation)+bl('Opportunities',p.opportunities)+bl('Actionables',p.actionables)+'</div>'}
function aovStatic(){
 var a=V.aov,th=IN()?Math.ceil(a*1.3/100)*100:Math.ceil(a*1.3/5)*5,hl=heroList(),p=hl[0]||'your best seller',b=esc(L.brand);
 return {shipping_threshold:'Your average order is '+money(a)+'. A free-shipping threshold of '+money(th)+' (about 30% above it) gives shoppers a reason to add one more item.',ideas:[
 {title:'Bundle around '+p,how:'Build a "'+b+' starter set" that pairs '+p+(hl[1]?' with '+hl[1]:' with its natural companion')+' and price it a little under the separate total. Show the saving on the product page and in the cart.',why:'A bundle makes the larger basket feel like the sensible choice.'},
 {title:'Free-shipping bar',how:'Add a cart bar: "Add '+money(th-a)+' more for free delivery". Threshold: '+money(th)+'.',why:'People add small items to clear a visible gap.'},
 {title:'Quantity breaks',how:'Offer 2 for a slightly lower unit price and 3 for a lower one still, on '+p+'.',why:'Works best on products that are used up or gifted.'},
 {title:'Add-on in the cart',how:'Show one low-priced item that goes with the cart contents, with one tap to add.',why:'Small add-ons convert at the moment of highest intent.'},
 {title:'Post-purchase offer',how:'On the thank-you page, offer a related item at a bundle price for the next few minutes, only if the offer is real.',why:'The buyer has already paid, so the extra step is small.'},
 {title:'Gift sets',how:'Package '+p+' as a gift set with a note card for occasions.',why:'Gift buyers spend more and do not compare prices as hard.'}]}}
function aovBlock(aov,ai){
 var h='<h3>Raise your order value</h3>'+call('Your average order value is <b>'+money(V.aov)+'</b>, under '+(IN()?'₹3,000':'$40')+'. At this level, ad costs eat most of the margin on a first order. These ideas raise what each order is worth, so every ad rupee goes further.'.replace(/ad rupee/,IN()?'ad rupee':'ad dollar'));
 h+=call('<b>Free-shipping threshold:</b> '+esc(aov.shipping_threshold));
 h+=tbl(['Idea','How to set it up','Why it works'],aov.ideas.map(function(i){return ['<b>'+esc(i.title)+'</b>',esc(i.how),esc(i.why)]}));
 return h+(ai?'':'<p class="small">Based on your answers. The live audit refines these once it has read your store.</p>')}
var _pCro=pCro;pCro=function(){
 var d=DEEP.cro,h='<h2>Website CRO for '+esc(L.brand)+'</h2><p class="lede">We read '+esc(V.site||'your website')+' and matched it page by page against Emveto’s conversion checklist.</p>'+forYou();
 if(d.s==='wait')return h+loadingBox('Reading your website and matching it to the checklist...')+(aovLow()?aovBlock(aovStatic(),false):'');
 if(d.s==='failed'||!d.d||!d.d.applies)return h+failBox()+_pCro()+(aovLow()?aovBlock(aovStatic(),false):'');
 var c=d.d;
 var miss=['collection','product'].filter(function(k){return c.pages[k]&&!c.pages[k].seen});
 if(miss.length)h+=call('<b>We read '+(4-[c.pages.home,c.pages.collection,c.pages.product,c.pages.cart].filter(function(p){return p&&!p.seen}).length)+' of 4 pages.</b> We could not open your '+miss.join(' or ')+' page, so those sections are checks, not findings. Send us one '+miss.join(' and one ')+' link on WhatsApp and we will complete them.',true);
 [['home','Home page'],['collection','Collection page'],['product','Product page'],['cart','Cart page']].forEach(function(x){h+=pageBlock(x[0],x[1],c.pages[x[0]])});
 if(aovLow())h+=aovBlock(c.aov||aovStatic(),!!c.aov);
 if(c.notes&&c.notes.length)h+='<p class="small">'+c.notes.map(esc).join(' ')+'</p>';
 return h+call('We read what is visible on your public pages. Things that need a logged-in store or analytics are marked as checks. We do not promise a specific uplift: measure each change before and after.')};
function intelCard(){
 var d=DEEP.intel;if(d.s==='wait')return loadingBox('Looking up what leading brands in your niche are doing...');
 if(d.s==='failed'||!d.d||!d.d.leaders||!d.d.leaders.length)return '';
 var h='<h3>What leading brands in your niche are doing</h3>';
 if(d.d.headline)h+=call('<b>'+esc(d.d.headline)+'</b>',true);
 h+='<p class="small">Every figure below comes with its source. Where we found no reliable figure, we show none.</p>';
 d.d.leaders.forEach(function(l){
  h+='<div class="dcard" style="margin-bottom:12px"><h4>'+esc(l.name)+'</h4><p>'+esc(l.why_leader)+'</p>'+
  (l.facts.length?lis(l.facts.map(function(f){return esc(f.stat)+' (<a href="'+esc(f.source)+'" target="_blank" rel="noopener">source</a>)'})):'')+
  (l.how_they_win.length?'<p><b>How they do it:</b></p>'+lis(l.how_they_win.map(esc)):'')+
  (l.gap_for_you?'<p class="small"><b>What it means for '+esc(L.brand)+':</b> '+esc(l.gap_for_you)+'</p>':'')+'</div>'});
 return h+call('Brands like these already run the playbook in this plan. Every month without it is a month they add customers and you stay where you are.',true)}
var _pComp2=pComp;pComp=function(){return _pComp2().replace(/^(<h2>[^<]*<\/h2>)/,'$1'+forYou())+intelCard()};
['pFocus','pPillars','pGrowth'].forEach(function(n){var o=window[n];window[n]=function(){var h=o();return h.replace(/^(<h2>[^<]*<\/h2>)/,'$1'+forYou(n==='pGrowth'?'':''))}});
if(typeof pFunnels==='function'){var _pFun=pFunnels;pFunnels=function(){return _pFun().replace(/^(<h2>[^<]*<\/h2>)/,'$1'+forYou())}}
var _pRet0=pRet;
pRet=function(){
 var d=DEEP.ret,base=_pRet0;
 var h='<h2>Retention plan for '+esc(L.brand)+'</h2>'+forYou();
 if(d.s==='wait')return h+loadingBox('Building your retention plan from your answers...')+'<h3>Meanwhile: the basics</h3>'+base().replace(/^<h2>[^<]*<\/h2>/,'');
 if(d.s==='failed'||!d.d||!d.d.flows||!d.d.flows.length)return h+failBox()+base().replace(/^<h2>[^<]*<\/h2>/,'');
 var r=d.d;
 h+='<h3>What your answers tell us</h3>'+tbl(['Area','What we found','What to do'],r.diagnosis.map(function(x){return ['<b>'+esc(x.area)+'</b>',esc(x.finding),esc(x.fix)]}));
 h+='<h3>Flows to set up</h3>'+tbl(['Flow','Trigger','Channel and timing','Message draft','Why it suits you'],r.flows.map(function(f){return ['<b>'+esc(f.name)+'</b>',esc(f.trigger),esc(f.channel)+'<br><span class="mini">'+esc(f.timing)+'</span>',esc(f.copy),esc(f.why)]}));
 if(r.repeat_levers.length)h+='<h3>Bringing '+esc(L.brand)+' customers back</h3>'+tbl(['Idea','How'],r.repeat_levers.map(function(x){return ['<b>'+esc(x.idea)+'</b>',esc(x.how)]}));
 if(r.kpis.length)h+='<h3>Numbers to track</h3>'+lis(r.kpis.map(esc));
 h+='<h3>Consent and channel rules</h3>'+lis(['<b>WhatsApp:</b> business-initiated messages need opt-in and an approved template, and are billed by category and country.',IN()?'<b>SMS in India:</b> needs DLT registration and an opt-out. India’s data protection consent duties start in May 2027, so keep consent records from now.':'<b>Elsewhere:</b> check local law for your market, such as GDPR and PECR, or TCPA and CAN-SPAM.','Stop every flow the moment the person buys, and never message bought or scraped lists.']);
 return h};
/* ---------- free first section: competition analysis, then locked sections that ask for payment ---------- */
var FREE_BUSY=false,PWV=false;
function startFreeIntel(cb){
 if(FREE_BUSY||!TOKEN||DEEP.intel.s==='ready'){if(cb)cb();return}
 FREE_BUSY=true;var tries=0;
 var end=function(s,d){DEEP.intel=s==='ready'?{s:'ready',d:d}:{s:'failed'};FREE_BUSY=false;paintComp();if(cb)cb()};
 (function go(){
  api('/api/deep?token='+encodeURIComponent(TOKEN)+'&part=intel').then(function(r){
   if(r.status==='ready')end('ready',r.data);else if(r.status==='failed')end('failed');
   else if(++tries<20)setTimeout(go,4000);else end('failed');
  }).catch(function(){if(++tries<20)setTimeout(go,5000);else end('failed')})})()}
function analyse(next){
 var cat=catName(),mk=mktName(),steps=['Reading the competitors you named','Finding who leads '+cat+' in '+mk,'Checking how they win and where the gap is','Scoring your ad health'];
 root.innerHTML='<div class="screen load"><h2 class="q">Analysing your competition...</h2><p class="small">About 30 seconds. Your score and your first strategy section are being built from your answers.</p><ol class="anl">'+steps.map(function(t,i){return '<li id="an'+i+'" class="'+(i===0?'on':'')+'">'+esc(t)+'</li>'}).join('')+'</ol></div>';
 var done=false,t0=Date.now(),k=0;
 var tick=setInterval(function(){var a=$('#an'+k);if(a){a.className='ok'}k++;var b=$('#an'+k);if(b)b.className='on'},6500);
 var fin=function(){if(done)return;done=true;clearInterval(tick);next()};
 DEEP.intel={s:'wait'};
 startFreeIntel(function(){setTimeout(fin,Math.max(0,6000-(Date.now()-t0)))});
 setTimeout(fin,32000)}
var LOCKS=function(){var pk=PACK();return [
 ['Focus groups and ad angles','Your plan names '+pk.per.length+' focus groups for '+esc(catName())+' in '+esc(mktName())+', with the hooks, formats and offers for each stage of the funnel, and '+pk.ang.length+' ad angles to test first.'],
 ['Content pillars','The content pillars to build, and how many new creatives to launch each week at your spend.'],
 isD2C()?['Website CRO','Your store checked page by page against Emveto’s conversion checklist, starting where shoppers drop off.']:['Funnels','Your lead funnel step by step: where leads are lost and what to change.'],
 ['Retention marketing','WhatsApp, SMS and email flows built from your answers: who to message, when, and what to say.'],
 ['Growth vision','Your next 30 days, a 6-month roadmap and projections sized to your spend.'],
 ['Media plan','Campaign structure and budget split for your first 30 days on Meta and Google.']]};
var OFFER_ROWS=[['free_shipping','Free shipping'],['cod','Cash on delivery'],['sale_or_discount','Sale or discount'],['bundles_or_sets','Bundles or sets'],['subscription','Subscription'],['reviews_or_ugc','Reviews or customer photos'],['loyalty_or_referral','Loyalty or referral'],['gifting','Gifting']];
function cell(v){return v===true?'<span class="mk y" aria-label="Yes">&#10003;</span>':v===false?'<span class="mk n" aria-label="No">&#8212;</span>':'<span class="mk u" aria-label="Not shown">?</span>'}
function chips(a){return a&&a.length?'<div class="chips">'+a.map(function(x){return '<span class="chip">'+esc(x)+'</span>'}).join('')+'</div>':''}
function compInner(){
 var c=L.comps||[],d=DEEP.intel,D=d&&d.s==='ready'&&d.d?d.d:null,h='';
 if(!c.length)return '<p class="lede">You skipped the competitor names, so this analysis is left blank. Send us two or three names any time and we will complete it.</p>'+gapBox();
 if(d&&d.s==='wait')h+=loadingBox('Reading your competitors’ pages...');
 var cs=D&&D.competitors&&D.competitors.length?D.competitors:null;
 if(D&&D.headline)h+=call('<b>'+esc(D.headline)+'</b>',true);
 if(D&&D.takeaways&&D.takeaways.length)h+='<div class="tk">'+D.takeaways.map(function(t,i){return '<div class="tk1"><span class="tkn">'+(i+1)+'</span><p>'+esc(t)+'</p></div>'}).join('')+'</div>';
 /* offers matrix: who does what, seen on the home pages we read */
 if(cs){
  var cols=[{n:L.brand||'You',f:D.own&&D.own.read?D.own.flags:null,me:1}].concat(cs.map(function(x){return {n:x.name,f:x.read?x.flags:null}}));
  h+='<h3>Who offers what</h3><div class="tw"><table class="mx"><thead><tr><th>Offer</th>'+cols.map(function(x){return '<th'+(x.me?' class="me"':'')+'>'+esc(x.n)+'</th>'}).join('')+'</tr></thead><tbody>'+
   OFFER_ROWS.map(function(r){return '<tr><td>'+r[1]+'</td>'+cols.map(function(x){return '<td'+(x.me?' class="me"':'')+'>'+cell(x.f?x.f[r[0]]:null)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'+
   '<p class="small legend"><span class="mk y">&#10003;</span> seen on their page &nbsp; <span class="mk n">&#8212;</span> clearly not there &nbsp; <span class="mk u">?</span> not shown or page not read. Based on each home page as read today.</p>';
  h+='<h3>What each competitor leads with</h3><div class="cmps">'+cs.map(function(x){
   var dm=domainOf(x.name)||(x.website||'').replace(/^https?:\/\//,'').replace(/\/.*$/,'');
   var links='<span class="lnk"><a href="'+adlib(x.name)+'" target="_blank" rel="noopener">Their live Meta ads</a>'+(dm?' · <a href="'+gtc(dm)+'" target="_blank" rel="noopener">Their live Google ads</a>':'')+'</span>';
   if(!x.read)return '<div class="cmp2"><div class="cmh"><b>'+esc(x.name)+'</b>'+links+'</div><p class="small">We could not read their website automatically. Open their live ads above to see what they run. Your full plan reviews them ad by ad.</p></div>';
   return '<div class="cmp2"><div class="cmh"><b>'+esc(x.name)+'</b>'+links+'</div>'+(x.positioning?'<p>'+esc(x.positioning)+'</p>':'')+
    (x.offers_found.length?'<p class="mini">Offers on their page</p>'+chips(x.offers_found):'')+
    (x.hooks.length?'<p class="mini">Messages they lead with</p>'+lis(x.hooks.map(function(t){return '&ldquo;'+esc(t)+'&rdquo;'})):'')+
    (x.price_signals?'<p class="small">Price signal: '+esc(x.price_signals)+'</p>':'')+
    (x.they_do_that_you_do_not.length?'<div class="miss"><b>They do this, and your site does not show it:</b>'+lis(x.they_do_that_you_do_not.map(esc))+'</div>':'')+'</div>'}).join('')+'</div>';
 }else{
  h+='<h3>Their live ads</h3><div class="cmps">'+c.map(function(n){var dm=domainOf(n);return '<div class="cmp"><b>'+esc(n)+'</b><span><a href="'+adlib(n)+'" target="_blank" rel="noopener">Their live Meta ads</a>'+(dm?' · <a href="'+gtc(dm)+'" target="_blank" rel="noopener">Their live Google ads</a>':'')+'</span></div>'}).join('')+'</div>'}
 if(D&&D.missing_out&&D.missing_out.length)h+='<div class="miss big"><h4>What you may be missing out on</h4>'+lis(D.missing_out.map(esc))+'</div>';
 h+=gapBox();
 /* ad counts cannot be read automatically: say so, and show what the full plan adds */
 h+='<div class="adnote"><b>How many ads are they running?</b><p>Ad counts, creative formats and hooks are only visible inside Meta and Google’s ad libraries, so we do not guess them. Use the live ad links above to see them today. Your full plan reviews them ad by ad and turns them into angles for you to test.</p></div>';
 if(D&&D.leaders&&D.leaders.length){
  h+='<h3>Who leads '+esc(catName())+' and how they win</h3>'+(D.leaders_headline?'<p>'+esc(D.leaders_headline)+'</p>':'')+'<p class="small">Every figure comes with its source. Where we found no reliable figure, we show none.</p>'+
  D.leaders.map(function(l){return '<div class="dcard" style="margin-bottom:12px"><h4>'+esc(l.name)+'</h4><p>'+esc(l.why_leader)+'</p>'+
   (l.facts.length?lis(l.facts.map(function(f){return esc(f.stat)+' (<a href="'+esc(f.source)+'" target="_blank" rel="noopener">source</a>)'})):'')+
   (l.how_they_win.length?'<p><b>How they do it:</b></p>'+lis(l.how_they_win.map(esc)):'')+
   (l.gap_for_you?'<p class="small"><b>What it means for '+esc(L.brand)+':</b> '+esc(l.gap_for_you)+'</p>':'')+'</div>'}).join('')}
 return h}
function gapBox(){return '<h3>The gap to own</h3>'+call('In '+esc(catName())+', the opening is usually <b>'+esc(PACK().gap)+'</b>. Build your ads and pages around what the competitors you named do not show.')}
function paintComp(){var el=$('#pvc');if(el)el.innerHTML=compInner()}
function PAYFAQ(){return '<div class="card faq" style="margin-top:14px"><h4>Before you decide</h4>'+
 '<h5>What exactly do I get?</h5><p>Every locked section in the tabs above, built from your own answers: focus groups and ad angles, content pillars, your website or funnel audit, retention marketing, a 6-month growth vision and a media plan.</p>'+
 '<h5>Is it generic advice?</h5><p>No. It uses your category, spend, order value, products, best customer and the competitors you named.</p>'+
 '<h5>When do I get it?</h5><p>It opens on this page as soon as you pay. A copy also goes to your WhatsApp and email.</p>'+
 '<h5>What if my ads already work?</h5><p>Then the plan focuses on scale: what to test next, where budget leaks and which audiences to add.</p>'+
 '<h5>Is payment secure?</h5><p>Yes. Payments go through Cashfree by UPI, card or netbanking. We never see your card details.</p>'+
 '<h5>Can I talk to someone first?</h5><p>Yes. You can book a strategy call with Emveto from inside the plan.</p></div>'}
function lockPanel(i){var t=LOCKS()[i];
 return '<h3 style="margin:0 0 6px">'+esc(t[0])+'</h3><p>'+t[1]+'</p><div class="lockbox"><span class="locktag"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7" rx="2" fill="#5E17EB"/><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="#5E17EB" stroke-width="1.6"/></svg> Locked</span>'+
  '<div class="bars" aria-hidden="true"><i></i><i></i><i class="s"></i><i></i><i></i><i class="s"></i></div></div>'+
  '<div class="unl"><b>Unlock your full 6-month strategy</b><div class="price">₹499 <small>including GST</small></div><p class="small" style="margin:0 0 10px">One payment of ₹499. All '+LOCKS().length+' sections above, built from your answers.</p><ol class="stp"><li>Pay securely by UPI, card or netbanking.</li><li>Your strategy opens on this page straight away.</li><li>A copy goes to your WhatsApp and email within 15 minutes, and you can book a strategy call from inside the plan.</li></ol><button class="btn" type="button" data-unlock="1">Unlock my strategy for ₹588.82</button><p class="small" style="margin:10px 0 0">Includes what Emveto would cost, if you want expert help. Secure payment by Cashfree.</p></div>'+PAYFAQ()}
previewCard=function(){
 var tabs=LOCKS().map(function(t,i){return '<button class="ptab" type="button" role="tab" aria-selected="false" data-lk="'+i+'"><svg width="10" height="12" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7" rx="2" fill="currentColor"/><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg> '+esc(t[0])+'</button>'}).join('');
 return '<div class="card prev"><div class="eyebrow">Now the solution</div><h3>Part 1 of your strategy: competition analysis</h3><p class="small" style="margin:0 0 8px">Free. The rest of your strategy follows below.</p>'+
  '<div class="ptabs" role="tablist"><button class="ptab on" type="button" role="tab" aria-selected="true" data-lk="-1">Competition analysis</button>'+tabs+'</div>'+
  '<div id="pvc" class="pvc" role="tabpanel">'+compInner()+'</div><div id="pvl" class="pvl" role="tabpanel" hidden></div>'+
  '<button class="btn" type="button" id="pvnext" style="margin-top:16px">Next: '+esc(LOCKS()[0][0])+'</button></div>'};
function bindPreview(){
 var tabs=document.querySelectorAll('.ptab'),pc=$('#pvc'),pl=$('#pvl'),nx=$('#pvnext');
 if(!pc)return;
 function show(i){
  Array.prototype.forEach.call(tabs,function(b){var on=+b.dataset.lk===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  if(i<0){pc.hidden=false;pl.hidden=true;nx.hidden=false;return}
  pc.hidden=true;pl.hidden=false;pl.innerHTML=lockPanel(i);nx.hidden=true;stepBeacon('evt:locked_tab_view',913);if(!PWV){PWV=true;stepBeacon('evt:paywall_view',912)}
  var u=pl.querySelector('[data-unlock]');if(u)u.onclick=function(){checkout()};
  var t=document.querySelector('.ptab.on');if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'center'})}
 Array.prototype.forEach.call(tabs,function(b){b.onclick=function(){show(+b.dataset.lk)}});
 nx.onclick=function(){show(0);var c=$('.prev');if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'})}}
function refreshDeep(){
 if(!PANES||!PANES.length||$('#deckroot').hidden)return;
 ['comp','cro','ret'].forEach(function(id){var el=$('#p-'+id);if(!el)return;for(var i=0;i<PANES.length;i++)if(PANES[i][0]===id){var y=window.scrollY;el.innerHTML=PANES[i][2]();if(CUR===id)window.scrollTo(0,y)}})}
function loadDeep(parts){
 var need=isD2C()?['cro','intel','ret']:['intel','ret'];
 if(!isD2C())DEEP.cro={s:'ready',d:{applies:false}};
 need.forEach(function(k){
  if(parts&&parts[k]){DEEP[k]={s:'ready',d:parts[k]};return}
  var tries=0;
  (function go(){
   api('/api/deep?token='+encodeURIComponent(TOKEN)+'&part='+k+(TV?'&tv='+encodeURIComponent(TV):'')).then(function(r){
    if(r.status==='ready'){DEEP[k]={s:'ready',d:r.data};refreshDeep()}
    else if(r.status==='failed'){DEEP[k]={s:'failed'};refreshDeep()}
    else if(++tries<30)setTimeout(go,r.status==='pending'?3000:5000);
    else{DEEP[k]={s:'failed'};refreshDeep()}
   }).catch(function(){if(++tries<30)setTimeout(go,6000);else{DEEP[k]={s:'failed'};refreshDeep()}})
  })()})}

/* booking */
ctaDone=function(){return '<div class="call"><span class="pill-ok">Request received</span><p style="margin:8px 0 0">An expert from Emveto will message you on WhatsApp at '+esc(L.phone)+' to confirm a time.</p></div>'+(CFG.bookingUrl?'<p style="margin-top:10px"><a class="btn" style="display:inline-block;text-decoration:none" href="'+esc(CFG.bookingUrl)+'" target="_blank" rel="noopener">Pick a time now</a></p>':'')};
bookAction=function(){
 st.interested=true;post('/api/intent',{token:TOKEN}).catch(function(){});track('Schedule');
 var c=$('#cta');if(c){c.innerHTML=ctaDone();c.scrollIntoView({block:'center',behavior:'smooth'})}
 if(CFG.bookingUrl){try{window.open(CFG.bookingUrl,'_blank','noopener')}catch(e){}}
};

var BOOT_PLAIN=false;
/* reminder links: continue where the person stopped */
function resumeFrom(t,n){
 n=n||0;
 if(!n){root.hidden=false;root.innerHTML='<div class="screen load"><h2 class="q">Opening your strategy...</h2><p class="small">One moment.</p></div>'}
 api('/api/report?token='+encodeURIComponent(t)+(TV?'&tv='+encodeURIComponent(TV):'')).then(function(r){
  if(r.status==='paid'){TOKEN=t;return applyReport(r,null)}
  return api('/api/resume?token='+encodeURIComponent(t)).then(function(d){
   var a=d.answers||{};V=a.raw||{};L={comps:a.comps||[],name:d.contact.name,brand:d.contact.brand,phone:d.contact.phone,email:d.contact.email};
   saveToken(t);PTOKEN=t;pSent=true;root.hidden=false;
   if(d.status==='lead')preview();else capture();
  });
 }).catch(function(){if(n<3)return setTimeout(function(){resumeFrom(t,n+1)},2500);firstScreen()});   // a slow or failed call must not drop a paying customer on the landing page
}

/* start: resume after a payment redirect or a returning visit */
(function init(){
 api('/api/config').then(function(c){CFG=c;initPixel(c.pixelId)}).catch(function(){});
 var p=new URLSearchParams(location.search),t=p.get('t'),o=p.get('o');
 if(!t){try{t=localStorage.getItem('bg_token')}catch(e){}if(t&&!p.get('resume')){t=null}}
 if(t){if(o||p.get('resume')){saveToken(t);waitPaid(o||null)}else resumeFrom(t)}
 else BOOT_PLAIN=true;   // the first screen is drawn after the analytics wrappers below, so the visit and question 1 are counted
})();

/* ---------- drop-off analytics: anonymous step beacons (see api/track.js and api/funnel.js) ---------- */
var SID=(function(){var k='bg_sid',v=null;try{v=sessionStorage.getItem(k)}catch(e){}if(!v){v=(Math.random().toString(36).slice(2)+Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,28);try{sessionStorage.setItem(k,v)}catch(e){}}return v})();
function stepBeacon(step,idx){try{var b=JSON.stringify({sid:SID,step:step,idx:idx,path:path()});
 if(navigator.sendBeacon&&navigator.sendBeacon('/api/track',new Blob([b],{type:'application/json'})))return;
 fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true}).catch(function(){})}catch(e){}}
(function(){
 var _h=hook,_q=question,_c=capture,_p=preview,_k=checkout;
 hook=function(){stepBeacon('landing',-1);return _h.apply(this,arguments)};
 var _sq=startQuiz;startQuiz=function(){stepBeacon('landing',-1);return _sq.apply(this,arguments)};
 question=function(i){var id=order()[i];if(id)stepBeacon('q:'+id,i);return _q.apply(this,arguments)};
 capture=function(){stepBeacon('contact',900);return _c.apply(this,arguments)};
 preview=function(){stepBeacon('result',910);stepBeacon('evt:score_view',911);var r=_p.apply(this,arguments);
  try{bindPreview();if(DEEP.intel.s==='wait')startFreeIntel()}catch(e){}
  return r};
 checkout=function(){stepBeacon('checkout',920);stepBeacon('evt:checkout_open',921);return _k.apply(this,arguments)};
 if(BOOT_PLAIN)firstScreen();
})();
