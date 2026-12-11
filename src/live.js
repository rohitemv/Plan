/* ---------- live mode: replaces the prototype's mock capture and checkout ---------- */
var CFG={pixelId:'',cashfreeMode:'sandbox',bookingUrl:''},AI=null,TOKEN=null,LEAD_EVT=null;
sample=function(){return ''};

function getCookie(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
function utm(){var o={},p=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){if(p.get(k))o[k]=p.get(k)});return o}
function tracking(){return {fbp:getCookie('_fbp'),fbc:getCookie('_fbc'),url:location.href.split('#')[0],utm:utm()}}
function api(path,opt){return fetch(path,opt).then(function(r){return r.json().then(function(j){if(!r.ok){var er=new Error(j.error||'Request failed');er.suggest=j.suggest;throw er}return j})})}
function post(path,body){return api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function track(name,data,id){try{if(window.fbq)fbq('track',name,data||{},id?{eventID:id}:undefined)}catch(e){}}
function saveToken(t){TOKEN=t;try{localStorage.setItem('bg_token',t)}catch(e){}}

function initPixel(id){
 if(!id||window.fbq)return;
 !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
 fbq('init',id);fbq('track','PageView');
}

function answerText(k){var q=Q[k];if(k==='site'||k==='insta')return V[k]||'Skipped';
 if(k==='comps')return L.comps&&L.comps.length?L.comps.join(', '):'Skipped';
 if(k==='web'){var w=V.web||{},p=[];if(w.bounce)p.push('Bounce '+w.bounce+'%');if(w.atc)p.push('Add-to-cart '+w.atc+'%');if(w.dur)p.push('Session '+w.dur+'s');if(w.cr)p.push('Conversion '+w.cr+'%');return p.join(', ')||'Skipped'}
 if(k==='aov')return V.aov?money(V.aov):'';
 var a=lab(k);if(V[k+'x'])a+=' ('+V[k+'x']+')';return a}
function qaList(){var out=[];try{order().forEach(function(k){var q=Q[k];out.push({q:typeof q.q==='function'?q.q():q.q,a:answerText(k)})})}catch(e){}return out}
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
capture=function(){
 _capture();trackCustom('QuizCompleted');
 var err=$('#err');err.insertAdjacentHTML('beforebegin','<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0"><input type="checkbox" id="cns" style="margin-top:3px"><span>I agree to receive my score, plan and follow-up from Emveto on WhatsApp and email. I can opt out any time.</span></label>');
 $('#f3').setAttribute('placeholder','+91 98123 45678');
 function maybePartial(){
  if(pSent||!$('#cns').checked)return;
  var n=$('#f1').value.trim(),ph=CC.checkPhone($('#f3').value),em=CC.checkEmail($('#f4').value);
  if(!n||!ph.ok||!em.ok)return;
  pSent=true;
  post('/api/partial',{consent:true,contact:{name:n,brand:$('#f2').value.trim(),phone:$('#f3').value.trim(),email:$('#f4').value.trim()},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
   .then(function(r){PTOKEN=r.token}).catch(function(){pSent=false});
 }
 ['f1','f2','f3','f4','cns'].forEach(function(id){var el=$('#'+id);el.addEventListener('input',function(){clearTimeout(pTimer);pTimer=setTimeout(maybePartial,1500)});el.addEventListener('change',function(){clearTimeout(pTimer);pTimer=setTimeout(maybePartial,800)})});
 $('#f3').addEventListener('blur',function(){var r=CC.checkPhone($('#f3').value);if($('#f3').value.trim().length>4)showErr(r.ok?'':r.error)});
 $('#f4').addEventListener('blur',function(){var r=CC.checkEmail($('#f4').value);if($('#f4').value.trim())showErr(r.ok?'':r.error,r.suggest)});
 $('#sub').onclick=function(){
  var pr=formProblem();if(pr){showErr(pr.m,pr.s);return}
  if(!$('#cns').checked){showErr('Please tick the box to continue.');return}
  L.name=$('#f1').value.trim();L.brand=$('#f2').value.trim();L.phone=$('#f3').value.trim();L.email=$('#f4').value.trim();
  var btn=$('#sub');btn.disabled=true;btn.textContent='Checking and saving...';
  post('/api/lead',{consent:true,token:PTOKEN||undefined,contact:{name:L.name,brand:L.brand,phone:L.phone,email:L.email},path:path(),score:score(),qualified:qualified(),answers:answersPayload(),tracking:tracking()})
   .then(function(r){saveToken(r.token);LEAD_EVT=r.eventId;track('Lead',{},r.eventId);preview()})
   .catch(function(e){btn.disabled=false;btn.textContent='Show my score';showErr(e.message||'Could not save. Please try again.',e.suggest)});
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

/* booking */
ctaDone=function(){return '<div class="call"><span class="pill-ok">Request received</span><p style="margin:8px 0 0">An expert from Emveto will message you on WhatsApp at '+esc(L.phone)+' to confirm a time.</p></div>'+(CFG.bookingUrl?'<p style="margin-top:10px"><a class="btn" style="display:inline-block;text-decoration:none" href="'+esc(CFG.bookingUrl)+'" target="_blank" rel="noopener">Pick a time now</a></p>':'')};
bookAction=function(){
 st.interested=true;post('/api/intent',{token:TOKEN}).catch(function(){});track('Schedule');
 var c=$('#cta');if(c){c.innerHTML=ctaDone();c.scrollIntoView({block:'center',behavior:'smooth'})}
 if(CFG.bookingUrl){try{window.open(CFG.bookingUrl,'_blank','noopener')}catch(e){}}
};

/* reminder links: continue where the person stopped */
function resumeFrom(t){
 api('/api/report?token='+encodeURIComponent(t)).then(function(r){
  if(r.status==='paid')return applyReport(r,null);
  return api('/api/resume?token='+encodeURIComponent(t)).then(function(d){
   var a=d.answers||{};V=a.raw||{};L={comps:a.comps||[],name:d.contact.name,brand:d.contact.brand,phone:d.contact.phone,email:d.contact.email};
   saveToken(t);PTOKEN=t;pSent=true;root.hidden=false;
   if(d.status==='lead')preview();else capture();
  });
 }).catch(function(){hook()});
}

/* start: resume after a payment redirect or a returning visit */
(function init(){
 api('/api/config').then(function(c){CFG=c;initPixel(c.pixelId)}).catch(function(){});
 var p=new URLSearchParams(location.search),t=p.get('t'),o=p.get('o');
 if(!t){try{t=localStorage.getItem('bg_token')}catch(e){}if(t&&!p.get('resume')){t=null}}
 if(t){if(o||p.get('resume')){saveToken(t);waitPaid(o||null)}else resumeFrom(t)}
})();
