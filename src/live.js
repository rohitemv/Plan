/* ---------- live mode: replaces the prototype's mock capture and checkout ---------- */
var CFG={pixelId:'',cashfreeMode:'sandbox',bookingUrl:''},AI=null,TOKEN=null,LEAD_EVT=null;
sample=function(){return ''};

function getCookie(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
function utm(){var o={},p=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){if(p.get(k))o[k]=p.get(k)});return o}
function tracking(){return {fbp:getCookie('_fbp'),fbc:getCookie('_fbc'),url:location.href.split('#')[0],utm:utm()}}
function api(path,opt){return fetch(path,opt).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Request failed');return j})})}
function post(path,body){return api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function track(name,data,id){try{if(window.fbq)fbq('track',name,data||{},id?{eventID:id}:undefined)}catch(e){}}
function saveToken(t){TOKEN=t;try{localStorage.setItem('bg_token',t)}catch(e){}}

function initPixel(id){
 if(!id||window.fbq)return;
 !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
 fbq('init',id);fbq('track','PageView');
}

function answersPayload(){
 var labels={};try{order().forEach(function(k){labels[k]=lab(k)})}catch(e){}
 return {site:V.site||'',comps:L.comps||[],labels:labels,marketLabel:mktName(),catLabel:catName(),offerLabel:V.bt===2?lab('offer'):'',raw:V};
}

/* lead capture: save on the server, then show the score */
var _capture=capture;
capture=function(){
 _capture();
 var err=$('#err');err.insertAdjacentHTML('beforebegin','<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0"><input type="checkbox" id="cns" style="margin-top:3px"><span>I agree to receive my score, plan and follow-up from Emveto on WhatsApp and email. I can opt out any time.</span></label>');
 $('#sub').onclick=function(){
  var n=$('#f1').value.trim(),b=$('#f2').value.trim(),p=$('#f3').value.replace(/[^\d+]/g,''),e=$('#f4').value.trim(),m='';
  if(!n)m='Please add your name.';else if(!b)m='Please add your business name.';else if(p.replace(/\D/g,'').length<10)m='Please add a valid WhatsApp number.';else if(!/^\S+@\S+\.\S+$/.test(e))m='Please add a valid email.';else if(!$('#cns').checked)m='Please tick the box to continue.';
  if(m){$('#err').textContent=m;return}
  L.name=n;L.brand=b;L.phone=$('#f3').value.trim();L.email=e;
  var btn=$('#sub');btn.disabled=true;btn.textContent='Saving...';
  post('/api/lead',{consent:true,contact:{name:L.name,brand:L.brand,phone:L.phone,email:L.email},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
   .then(function(r){saveToken(r.token);LEAD_EVT=r.eventId;track('Lead',{},r.eventId);preview()})
   .catch(function(err){btn.disabled=false;btn.textContent='Show my score';$('#err').textContent=err.message||'Could not save. Please try again.'});
 };
};

/* checkout: Cashfree */
function loadCashfree(){return new Promise(function(ok,no){if(window.Cashfree)return ok();var s=document.createElement('script');s.src='https://sdk.cashfree.com/js/v3/cashfree.js';s.onload=ok;s.onerror=function(){no(new Error('Could not load the payment window. Please try again.'))};document.head.appendChild(s)})}
checkout=function(){
 track('InitiateCheckout',{value:588.82,currency:'INR'});
 var gst=499*0.18,tot=499+gst;
 $('#sheet').innerHTML='<h3 style="margin-bottom:4px">Checkout</h3><p class="small">Secure payment by Cashfree. Your strategy unlocks as soon as the payment is confirmed.</p>'+
 '<div class="sum"><span>6-month growth strategy</span><span>₹499.00</span></div><div class="sum"><span>GST (18%)</span><span>₹'+gst.toFixed(2)+'</span></div><div class="sum t"><span>Total</span><span>₹'+tot.toFixed(2)+'</span></div>'+
 '<div class="err" id="perr"></div><button class="btn" id="ok" style="margin-top:14px">Pay ₹'+tot.toFixed(2)+'</button><button class="link" id="cx" style="width:100%">Cancel</button>';
 $('#modal').classList.add('on');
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
 AI=r.ai||null;st.paid=true;st.deadline=r.deadline?new Date(r.deadline).getTime():Date.now()+72*3600*1000;
 if(orderId)track('Purchase',{value:588.82,currency:'INR'},orderId);
 openDeck();
}

/* AI-written sections, shown only when the report is ready */
function aiBox(title,inner){return '<div class="ai"><h3>'+title+'</h3>'+inner+'<p class="small">Written from your website and the competitors you named. Review before you act on it.</p></div>'}
function aiUnavailable(){return AI?'':call('Your personalised notes are still being written. Refresh this page in a minute.',true)}
var _pComp=pComp;pComp=function(){
 var h=_pComp();if(!AI)return h+aiUnavailable();
 var rows=AI.competitors.map(function(c){return [ '<b>'+esc(c.name)+'</b>'+(c.seen?'':'<br><span class="mini">website not readable</span>'),esc(c.positioning),esc(c.offer),esc(c.proof),esc(c.how_to_differ)]});
 var own=AI.site;
 return h+aiBox('What we read on your site and theirs',
  '<p><b>Your positioning:</b> '+esc(own.positioning)+'</p><p><b>Your offer:</b> '+esc(own.offer)+'</p>'+
  (own.proof_seen.length?'<p><b>Proof we saw:</b></p>'+lis(own.proof_seen.map(esc)):'')+(own.proof_missing.length?'<p><b>Proof we did not see:</b></p>'+lis(own.proof_missing.map(esc)):'')+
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

/* booking */
ctaDone=function(){return '<div class="call"><span class="pill-ok">Request received</span><p style="margin:8px 0 0">An expert from Emveto will message you on WhatsApp at '+esc(L.phone)+' to confirm a time.</p></div>'+(CFG.bookingUrl?'<p style="margin-top:10px"><a class="btn" style="display:inline-block;text-decoration:none" href="'+esc(CFG.bookingUrl)+'" target="_blank" rel="noopener">Pick a time now</a></p>':'')};
var _openDeck=openDeck;openDeck=function(){
 _openDeck();
 var it=$('#int');if(it)it.onclick=function(){st.interested=true;post('/api/intent',{token:TOKEN}).catch(function(){});track('Schedule');$('#cta').innerHTML=ctaDone()};
};

/* start: resume after a payment redirect or a returning visit */
(function init(){
 api('/api/config').then(function(c){CFG=c;initPixel(c.pixelId)}).catch(function(){});
 var p=new URLSearchParams(location.search),t=p.get('t'),o=p.get('o');
 if(!t){try{t=localStorage.getItem('bg_token')}catch(e){}if(t&&!p.get('resume')){t=null}}
 if(t){saveToken(t);waitPaid(o||null)}
})();
