var root=$('#root'),bar=$('#bar').firstElementChild;
function setBar(p){p=Math.max(0,Math.min(100,p));bar.style.width=p+'%';var pb=$('#bar');if(pb)pb.setAttribute('aria-valuenow',Math.round(p))}
/* TODO(Rohit): no terms, privacy or refund page exists yet (tryemveto.com has none). Put each real URL here and the links appear by themselves: next to the consent tick box, in the checkout sheet. Nothing is shown while a value is empty. */
var LEGAL={terms:'',privacy:'',refund:''};
function legalLine(keys){var a=keys.filter(function(k){return LEGAL[k]}).map(function(k){return '<a href="'+LEGAL[k]+'" target="_blank" rel="noopener">'+({terms:'Terms',privacy:'Privacy policy',refund:'Refund policy'})[k]+'</a>'});return a.join(' · ')}
function num(s){var n=parseFloat(String(s).replace(/[^\d.]/g,''));return isFinite(n)?n:NaN}


/* ---------- progress (survives a reload), page title, step label ---------- */
var PROG_KEY='plan.quiz.v1';
function setTitle(t){try{document.title=t?t+' | Brand Growth':'Brand Growth'}catch(e){}}
function saveProg(i){try{localStorage.setItem(PROG_KEY,JSON.stringify({v:1,i:i,V:V,L:{name:L.name||'',brand:L.brand||'',phone:L.phone||'',email:L.email||'',comps:L.comps||[],consent:!!L.consent},tok:(window.PTOKEN_GET?PTOKEN_GET():null),at:Date.now()}))}catch(e){}}
function loadProg(){try{var d=JSON.parse(localStorage.getItem(PROG_KEY)||'null');if(d&&d.v===1&&d.i>0&&d.V&&typeof d.V==='object')return d}catch(e){}return null}
function clearProg(){try{localStorage.removeItem(PROG_KEY)}catch(e){}}
/* Total steps for the label. Until "have you run ads" is answered we show the longest path for the business type picked so far. */
function stepTotal(){
 if(V.ran!=null)return order().length;
 var r=V.ran,b=V.bt;V.ran=0;if(V.bt==null)V.bt=0;var n=order().length;V.ran=r;V.bt=b;return n}
function stepLabel(i){var t=stepTotal(),s='Question '+(i+1)+' of '+t;
 if(i>=9){var m=Math.max(1,Math.round((t-i)*0.2));s+=' · About '+m+(m===1?' minute':' minutes')+' left'}
 return s}
var CARRY='';   // the short acknowledgement from the last answer, shown at the top of the next question so the tap never waits

/* ---------- screens ---------- */
function hook(){
 setBar(0);window.scrollTo(0,0);setTitle('');
 var sv=loadProg();
 root.innerHTML='<div class="land"><div class="hero-t">'+(sv?'<div class="resume" id="resume" role="region" aria-label="Quiz in progress"><p>You have a quiz in progress. Pick up where you left off?</p><div class="rb"><button class="btn" id="rs">Resume</button><button class="link" id="ro">Start over</button></div></div>':'')+'<div class="eyebrow">Brand Growth: get your free score</div>'+
 '<h1>Find the <span class="hl">3 leaks</span> costing your D2C brand orders</h1>'+
 '<p class="sub"><b>You already know something is leaking. This tells you where.</b> A free 100-point ad health score in about 8 minutes, then the exact fixes, built from your own spend, category and numbers.</p>'+
 '<div class="cta"><button class="btn" id="go">Start My Growth Journey</button><p class="small">24 to 30 questions, about 8 minutes. Your score is free.</p></div></div>'+
 abStats()+
 '<div class="ab-h ab-hs">Trusted by D2C brands, service businesses and coaches</div>'+abMarquee()+
 '<div class="ab-h ab-hs">As featured in</div>'+abPress()+
 '<div class="ab-h">Results we have delivered</div>'+abTop3()+
 '<div class="ab-h">What founders say about working with Emveto</div>'+abTest(3)+
 '<div class="ab-h">Experience across 5 markets</div>'+abMarkets()+
 '<div class="ab-h">Meet the founders</div>'+abFounders()+
 '<div class="ab-final"><div class="cta"><button class="btn" id="go2">Start My Growth Journey</button><p class="small">Your score is free. Pay only if you want the full 6-month strategy.</p></div></div>'+
 '<div class="stick" id="stick"><button class="btn" id="go3">Start My Growth Journey</button></div></div>';
 $('#go').onclick=$('#go2').onclick=$('#go3').onclick=function(){ev('QuizStart');question(0)};
 if(sv){$('#rs').onclick=function(){V=sv.V;L=L||{};L.name=sv.L.name;L.brand=sv.L.brand;L.phone=sv.L.phone;L.email=sv.L.email;L.consent=!!sv.L.consent;L.comps=sv.L.comps||[];if(sv.tok&&window.PTOKEN_SET)PTOKEN_SET(sv.tok);ev('QuizResume','from question '+(sv.i+1));question(sv.i)};
  $('#ro').onclick=function(){clearProg();V={};L={comps:[]};if(window.PTOKEN_SET)PTOKEN_SET(null);var r=$('#resume');if(r)r.parentNode.removeChild(r)}}
 try{var st=$('#stick'),vis={a:true,b:false};
  var upd=function(){st.classList.toggle('on',!vis.a&&!vis.b)};
  var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id==='go'?'a':'b']=e.isIntersecting});upd()});
  io.observe($('#go'));io.observe($('#go2'));
 }catch(e){$('#stick').classList.add('on')}
}
var DEMOS=[
 {name:'1. D2C: ran ads, no results',v:{bt:0,cat:3,site:'sampleskincare.in',market:0,ran:0,rand:1,aov:1200,revenue:2,budget:2,runner:1,challenge:2,creatives:1,ctypes:1,channels:1,tracking:1,repeat:2,breakeven:2,webopt:1,webdrop:3,target:1},web:{bounce:'62',atc:'3.1',dur:'74',cr:'1.2'},comps:['Competitor One','competitortwo.com']},
 {name:'2. D2C: never ran ads',v:{bt:0,cat:4,site:'samplefoods.in',market:0,ran:1,aov:650,budget:1,goal:1,cres:1,wres:2,serious:1},comps:['Rival Foods']},
 {name:'3. Coach: ran ads, no results',v:{bt:2,cat:1,offer:1,site:'@samplecoach',market:1,ran:0,rand:1,funnel:3,price:2,crm:1,runner:2,budget:2,challenge:0,creatives:2,ctypes:0,tracking:1,qualify:2,target:1},comps:['Coach Rival']},
 {name:'4. Coach: never ran ads',v:{bt:2,cat:0,offer:0,site:'@samplefinance',market:2,ran:1,funnel:0,price:1,budget:1,goal:1,cres:1,wres:1,crm:1,serious:1},comps:['Money Rival One','Money Rival Two']},
 {name:'5. Service: ran ads, no results',v:{bt:1,cat:3,site:'sampledental.in',market:0,ran:0,rand:1,funnel:0,price:1,crm:2,runner:3,budget:1,challenge:0,creatives:1,ctypes:1,tracking:1,qualify:1,target:1},comps:['Clinic Rival']},
 {name:'6. Service: never ran ads',v:{bt:1,cat:0,site:'samplehomes.in',market:4,ran:1,funnel:2,price:3,budget:3,goal:2,cres:2,wres:1,crm:1,serious:0},comps:['Builder Rival']}
];
function loadDemo(i){var d=DEMOS[i];V={};L={comps:[]};for(var k in d.v)V[k]=d.v[k];if(d.web)V.web=d.web;L.comps=d.comps.slice();
 L.name='Asha Rao';L.brand='Sample Business';L.phone='+91 98765 43210';L.email='asha@example.com';ev('QuizStart','sample path '+path());capture()}

function question(i){
 var ord=order(),id=ord[i];if(!id){saveProg(i);return loader()}
 saveProg(i);
 var m0=$('#modal');if(m0)m0.classList.remove('on');   // a dialog from the last step must never follow you to this one
 var q=Q[id],qt=typeof q.q==='function'?q.q():q.q,o=typeof q.o==='function'?q.o():q.o;
 var total=ord.length+(V.ran==null?9:0);setBar(((i+1)/(total+2))*100);
 var lbl=stepLabel(i);setTitle(lbl.split(' · ')[0]);var pbr=$('#bar');if(pbr)pbr.setAttribute('aria-valuetext',lbl);
 var carry=q.t==='cap'?'':CARRY;CARRY='';
 var born=Date.now(),tooSoon=function(){return Date.now()-born<350};   // ignore a second tap that lands on the new screen
 var h='<div class="screen"><div class="nav2"><button class="link" id="back">'+(i?'← Back':'← Start')+'</button><span class="small steplbl">'+esc(lbl)+'</span></div>'+(carry?'<div class="carry" role="status"><span class="ck">✓</span>'+esc(carry)+'</div>':'')+'<h2 class="q">'+esc(qt)+'</h2>'+(q.hint&&q.t!=='n'?'<p class="small qhint">'+esc(typeof q.hint==='function'?q.hint():q.hint)+'</p>':'');
 if(q.t==='cap')return capStep(i,h,tooSoon);
 if(q.t==='c'){
  var picks=V[id+'all']||[],isSel=function(j){if(q.multi)return picks.indexOf(j)>-1;var dj=V[id+'d'];if(dj!=null)return dj===j;return V[id]===(q.vm?q.vm[j]:j)};
  h+='<div class="opts"'+(q.multi?' role="group" aria-label="Pick up to '+q.multi+'"':' role="radiogroup"')+'>'+o.map(function(x,j){var on=isSel(j);return '<button class="opt'+(on?' sel':'')+'" data-j="'+j+'" '+(q.multi?'aria-pressed="'+on+'"':'role="radio" aria-checked="'+on+'"')+'>'+esc(x)+'</button>'}).join('')+'</div><div class="sp" id="spx" hidden><input class="in" id="spi" type="text" placeholder="Please specify" autocomplete="off" value="'+esc(V[id+'x']||'')+'">'+(q.multi?'':'<button class="btn" id="spb">Continue</button>')+'</div>'+(q.multi?'<div class="err" id="err"></div><button class="btn" id="next">Continue</button>':'')}
 else if(q.t==='t'){h+='<input class="in" id="tin" type="text" autocomplete="off" maxlength="160" placeholder="'+esc(typeof q.ph==='function'?q.ph():q.ph)+'" value="'+esc(V[id]||'')+'"><div class="err" id="err"></div><button class="btn" id="next">Continue</button>'+(q.skipTxt?'<button class="link" id="skip">'+esc(q.skipTxt)+'</button>':'')}
 else if(q.t==='n'){var ph=typeof q.ph==='function'?q.ph():q.ph,sk=q.skip?q.skip():'',cur=q.get?q.get():V[id];h+='<input class="in" id="nin" type="text" inputmode="decimal" autocomplete="off" placeholder="'+esc(ph)+'" value="'+esc(cur||'')+'">'+(q.hint?'<p class="small" style="margin:8px 0 0">'+esc(q.hint())+'</p>':'')+'<div class="err" id="err"></div><button class="btn" id="next">Continue</button>'+(sk?'<button class="link" id="skip">'+esc(sk)+'</button>':'')}
 else if(q.t==='f'){h+='<div class="fld">'+q.fields.map(function(f,j){return '<div><label class="lbl" for="fl'+j+'">'+esc(f.l)+'</label><input class="in" id="fl'+j+'" type="text" inputmode="decimal" placeholder="'+esc(f.ph)+'" value="'+esc((V.web&&V.web[f.k])||'')+'"></div>'}).join('')+'</div><button class="btn" id="next">Continue</button><button class="link" id="skip">'+esc(q.skip)+'</button>'}
 else{h+='<textarea class="in" id="min" placeholder="'+esc(q.ph)+'">'+esc(L.comps.join('\n'))+'</textarea><button class="btn" id="next">Continue</button><button class="link" id="skip">Skip, I am not sure</button>'}
 h+='</div>';
 root.innerHTML=h;
 $('#back').onclick=function(){i?question(i-1):hook()};
 function advance(){ev('Q'+(i+1)+' '+id);question(i+1)}
 function mirror(sk){var rem=V.ran==null?-1:order().length-i-1,nud=rem>1?' Just '+rem+' more to go.':rem===1?' One last question to go.':rem===0?' That was the last one. Your score is next.':'';var t=((sk&&q.ms)?q.ms:(typeof q.m==='function'?q.m():q.m))||'';return t?t+nud:''}
 function done(sk){CARRY=mirror(sk);advance()}
 function skipPop(title,body,addTxt,onAdd,onSkip){var md=$('#modal');md.setAttribute('aria-label',title);$('#sheet').innerHTML='<h3 style="margin-bottom:8px">'+esc(title)+'</h3><p style="font-size:15px;color:var(--muted)">'+esc(body)+'</p><button class="btn" id="spadd" style="margin-top:14px">'+esc(addTxt)+'</button><button class="link" id="spskip" style="width:100%">Skip anyway</button>';md.classList.add('on');$('#spadd').onclick=function(){md.classList.remove('on');onAdd()};$('#spskip').onclick=function(){md.classList.remove('on');onSkip()}}
 if(q.t==='c'){
  var btns=document.querySelectorAll('.opt');
  if(q.multi){
   var otherJ=o.length-1,all=(V[id+'all']||[]).slice(),paint=function(){Array.prototype.forEach.call(btns,function(x){var on=all.indexOf(+x.dataset.j)>-1;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});$('#spx').hidden=all.indexOf(otherJ)<0};
   paint();
   Array.prototype.forEach.call(btns,function(b){b.onclick=function(){if(tooSoon())return;var j=+b.dataset.j,at=all.indexOf(j);$('#err').textContent='';
    if(at>-1)all.splice(at,1);else{if(all.length>=q.multi)all.shift();all.push(j)}
    paint();if(j===otherJ&&all.indexOf(j)>-1)$('#spi').focus()}});
   $('#next').onclick=function(){if(tooSoon())return;
    if(!all.length){$('#err').textContent='Please pick at least one.';return}
    var ox=$('#spi').value.trim();
    if(all.indexOf(otherJ)>-1&&!ox){$('#err').textContent='Please say what the problem is, or pick another option.';$('#spi').focus();return}
    V[id+'all']=all;V[id+'x']=all.indexOf(otherJ)>-1?ox:'';
    var first=all.filter(function(x){return x!==otherJ})[0];V[id]=all[0]!==otherJ?all[0]:(first==null?null:first);
    Array.prototype.forEach.call(btns,function(x){x.disabled=true});$('#next').disabled=true;done()};
  }else Array.prototype.forEach.call(btns,function(b){b.onclick=function(){if(tooSoon())return;
   var j=+b.dataset.j;V[id]=q.vm?q.vm[j]:j;if(q.vm)V[id+'d']=j;if(id==='ran')V.ranScale=(j===0);
   Array.prototype.forEach.call(btns,function(x){x.classList.remove('sel');x.setAttribute('aria-checked','false')});b.classList.add('sel');b.setAttribute('aria-checked','true');
   if(/^Other/.test(o[j])){$('#spx').hidden=false;$('#spi').focus();$('#spb').onclick=function(){if(tooSoon())return;var v=$('#spi').value.trim();if(!v){$('#spi').focus();return}V[id+'x']=v;Array.prototype.forEach.call(btns,function(x){x.disabled=true});$('#spb').disabled=true;done()};return}
   Array.prototype.forEach.call(btns,function(x){x.disabled=true});done();
  }});
 }else if(q.t==='t'){
  $('#next').onclick=function(){if(tooSoon())return;var v=$('#tin').value.trim(),ok;
   if(q.kind==='text')ok=v.length>=2;
   else if(q.kind==='ig')ok=/^@?[A-Za-z0-9._]{2,30}$/.test(v)||/instagram\.com\/[A-Za-z0-9._]+/i.test(v);
   else ok=/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v);
   if(!ok){$('#err').textContent=q.kind==='text'?'Please type a short answer, or skip this one.':q.kind==='ig'?'Please enter your Instagram link or handle, like @yourbrand.':'Please enter your website, like yourbrand.com.';return}
   V[id]=v;$('#next').disabled=true;done()};
  if(q.skipTxt)$('#skip').onclick=function(){if(tooSoon())return;V[id]='';$('#skip').disabled=true;done()};
 }else if(q.t==='n'){
  $('#next').onclick=function(){if(tooSoon())return;var n=(q.parse||num)($('#nin').value);if(!(n>0)){$('#err').textContent='Please enter a number greater than zero.';return}
   if(q.set&&n<(IN()?1000:50)){$('#err').textContent='Please enter the full monthly amount, for example '+(IN()?'45000':'1200')+'.';return}
   if(q.set)q.set(n);else V[id]=n;$('#next').disabled=true;done()};
  if(sk)$('#skip').onclick=function(){if(tooSoon())return;V.budgetAmt=null;V.budget=4;$('#skip').disabled=true;done()};
 }else if(q.t==='f'){
  function webGo(){var w={};q.fields.forEach(function(f,j){var x=$('#fl'+j).value.trim();if(x)w[f.k]=x});
   if(!Object.keys(w).length){skipPop('Skip your website numbers?','Your strategy includes an analysis of your website numbers. If you skip this, that analysis will be left blank.','Add my numbers',function(){$('#fl0').focus()},function(){V.web={};$('#next').disabled=true;$('#skip').disabled=true;done(true)});return}
   V.web=w;$('#next').disabled=true;$('#skip').disabled=true;done()}
  $('#next').onclick=function(){if(!tooSoon())webGo()};$('#skip').onclick=function(){if(!tooSoon())webGo()};
 }else{
  function fin(list){if(!list.length){skipPop('Skip competitor names?','Your strategy includes a competition analysis built from the competitors you name. If you skip this, the competition analysis will be left blank.','Add competitors',function(){$('#min').focus()},function(){L.comps=[];$('#next').disabled=true;$('#skip').disabled=true;done(true)});return}
   L.comps=list;$('#next').disabled=true;$('#skip').disabled=true;done()}
  $('#next').onclick=function(){if(tooSoon())return;fin($('#min').value.split(/\n|,/).map(function(s){return s.trim()}).filter(Boolean).slice(0,3))};
  $('#skip').onclick=function(){if(tooSoon())return;fin([])};
 }
}

function phoneMarkup(){return '<div class="ph"><select class="in" id="f3c" aria-label="Country code">'+CCS.map(function(c){return '<option value="'+c[0]+'">'+c[1]+' +'+c[0]+'</option>'}).join('')+'</select><input class="in" id="f3n" inputmode="numeric" autocomplete="tel-national" placeholder="'+(IN()?'98123 45678':'Phone number')+'"></div><input type="hidden" id="f3" value=""><div class="small" id="f3h" aria-live="polite"></div>'}
/* Overwritten in live.js: saves the partial lead (name + WhatsApp) with stage "quiz_partial". */
function capPartial(){}
/* Capture step after the "about your business" block, before the diagnostic questions. Email and consent stay on the final screen. */
function capStep(i,h,tooSoon){
 h+='<p class="small" style="margin:-4px 0 14px">We will send your score to this number. No spam.</p>'+
 '<label class="lbl" for="f1">Your name</label><input class="in" id="f1" value="'+esc(L.name||'')+'" autocomplete="name">'+
 '<label class="lbl" for="f3n">WhatsApp number</label>'+phoneMarkup()+
 '<label class="lbl" for="f2">Business name</label><input class="in" id="f2" value="'+esc(L.brand||'')+'" autocomplete="organization">'+
 '<label class="chk"><input type="checkbox" id="ccns"'+(L.consent?' checked':'')+'><span>I agree that Emveto may use this number to send my score and strategy on WhatsApp. I can opt out any time.'+(LEGAL.privacy?' <a href="'+LEGAL.privacy+'" target="_blank" rel="noopener">Privacy policy</a>':'')+'</span></label>'+
 '<div class="err" id="err" role="alert"></div><button class="btn" id="next">Continue</button></div>';
 root.innerHTML=h;phoneField();
 $('#back').onclick=function(){question(i-1)};
 $('#next').onclick=function(){
  if(tooSoon())return;
  var n=$('#f1').value.trim(),b=$('#f2').value.trim(),p=$('#f3').value.trim(),m='',cc=window.ContactCheck?ContactCheck.checkPhone(p):null;
  if(!n)m='Please add your name.';else if(cc?!cc.ok:p.replace(/\D/g,'').length<10)m=cc&&cc.error?cc.error:'Please add a valid WhatsApp number.';else if(!b)m='Please add your business name.';
  if(!m&&!$('#ccns').checked)m='Please tick the box to continue.';
  if(m){$('#err').textContent=m;return}
  L.name=n;L.brand=b;L.phone=p;L.consent=true;$('#next').disabled=true;
  capPartial();ev('Q'+(i+1)+' cap');CARRY='';question(i+1)};
}
function loader(){
 setBar(94);CARRY='';setTitle('Building your plan');
 var steps=['Reading your answers','Reading your website','Mapping audiences and creative angles','Building your funnel and budget split','Plan ready'];
 root.innerHTML='<div class="screen load"><h2 class="q">Building your plan…</h2><div class="pb"><i id="pbi"></i></div><ul class="ticks" id="tk">'+steps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul></div>';
 var p=0,lis=document.querySelectorAll('#tk li');
 var t=setInterval(function(){p+=5;$('#pbi').style.width=p+'%';
  for(var n=0;n<lis.length;n++){if(p>=(n+1)*20)lis[n].className='done'}
  if(p>=100){clearInterval(t);setTimeout(capture,400)}},200);
}

/* WhatsApp field: country code dropdown + number, joined into one "+CC number" value in the hidden #f3 */
var CCS=[['91','🇮🇳 India'],['971','🇦🇪 UAE'],['1','🇺🇸 USA / Canada'],['44','🇬🇧 UK'],['61','🇦🇺 Australia'],['65','🇸🇬 Singapore'],['966','🇸🇦 Saudi Arabia'],['974','🇶🇦 Qatar'],['965','🇰🇼 Kuwait'],['968','🇴🇲 Oman'],['973','🇧🇭 Bahrain'],['49','🇩🇪 Germany'],['33','🇫🇷 France'],['64','🇳🇿 New Zealand'],['27','🇿🇦 South Africa'],['60','🇲🇾 Malaysia'],['94','🇱🇰 Sri Lanka'],['977','🇳🇵 Nepal'],['880','🇧🇩 Bangladesh'],['92','🇵🇰 Pakistan']];
function phoneField(){
 var sel=$('#f3c'),inp=$('#f3n'),hid=$('#f3'),hint=$('#f3h');
 var dflt=[ '91','1','44','61','971','49','91' ][V.market==null?0:V.market];
 var cc=dflt,nat='';
 if(L.phone){var m=String(L.phone).replace(/[^\d+]/g,'');if(m.charAt(0)==='+'){var best='';CCS.forEach(function(c){if(m.indexOf('+'+c[0])===0&&c[0].length>best.length)best=c[0]});if(best){cc=best;nat=m.slice(best.length+1)}}}
 sel.value=cc;inp.value=nat;
 function fmt(n){return cc==='91'&&n.length>5?n.slice(0,5)+' '+n.slice(5):n}
 function sync(){
  var raw=inp.value,d=raw.replace(/\D/g,'');
  if(raw.trim().charAt(0)==='+'){var best='';CCS.forEach(function(c){if(d.indexOf(c[0])===0&&c[0].length>best.length)best=c[0]});if(best){cc=best;sel.value=best;d=d.slice(best.length)}}
  else if(cc==='91'&&d.length===12&&d.indexOf('91')===0)d=d.slice(2);
  d=d.replace(/^0+/,'');
  if(cc==='91')d=d.slice(0,10);else d=d.slice(0,13);
  if(inp.value!==fmt(d))inp.value=fmt(d);
  hid.value=d?'+'+cc+' '+fmt(d):'';
  var r=d&&window.ContactCheck?ContactCheck.checkPhone(hid.value):null;
  hint.textContent=!d?'':(r&&r.ok?'We will WhatsApp +'+cc+' '+fmt(d)+'. Please check it is right.':(cc==='91'?'Enter the 10-digit mobile number ('+d.length+' so far).':''));
  hint.style.color=r&&r.ok?'#17803d':'var(--muted)';
  hid.dispatchEvent(new Event('input',{bubbles:true}));
 }
 sel.onchange=function(){cc=sel.value;sync()};
 inp.oninput=sync;sync();
}
function capture(){
 setBar(97);setTitle('Your details');
 var pre=!!(L.name&&L.brand&&L.phone&&L.consent);
 root.innerHTML='<div class="screen"><h2 class="q">Your score is ready. Where should we send your plan?</h2>'+
 (pre?'<div id="cdet" hidden>':'')+
 '<label class="lbl" for="f1">Your name</label><input class="in" id="f1" value="'+esc(L.name||'')+'" autocomplete="name">'+
 '<label class="lbl" for="f2">Business name</label><input class="in" id="f2" value="'+esc(L.brand||'')+'">'+
 '<label class="lbl" for="f3n">WhatsApp number</label>'+phoneMarkup()+
 (pre?'</div><p class="small" id="csum" style="margin:0 0 4px">Your score goes to <b id="csn"></b> on WhatsApp. <button class="link" id="cedit" style="display:inline;padding:0 0 0 4px;font-weight:700">Change</button></p>':'')+
 '<label class="lbl" for="f4">Email</label><input class="in" id="f4" value="'+esc(L.email||'')+'" inputmode="email" autocomplete="email">'+
 '<div class="err" id="err"></div><button class="btn" id="sub">Show my score</button>'+
 '<p class="small" style="margin-top:10px">'+(pre?'We will also email your score and strategy to this address. No spam.':'We send your score and unlock link on WhatsApp. No spam.')+'</p></div>';
 phoneField();
 if(pre){$('#csn').textContent=$('#f3').value||L.phone;$('#cedit').onclick=function(){$('#cdet').hidden=false;$('#csum').hidden=true;$('#f1').focus()}}
 $('#sub').onclick=function(){
  var n=$('#f1').value.trim(),b=$('#f2').value.trim(),p=$('#f3').value.replace(/[^\d+]/g,''),e=$('#f4').value.trim(),m='';
  if(!n)m='Please add your name.';else if(!b)m='Please add your business name.';else if(p.replace(/\D/g,'').length<10)m='Please add a valid WhatsApp number.';else if(!/^\S+@\S+\.\S+$/.test(e))m='Please add a valid email.';
  if(m){$('#err').textContent=m;return}
  L.name=n;L.brand=b;L.phone=$('#f3').value.trim();L.email=e;
  ev('Lead','path '+path()+'; name, business, WhatsApp, email sent to CRM');if(qualified())ev('QualifiedLead','budget band is qualified');
  ev('WhatsApp message 1 queued','within 5 min via Interakt if unpaid');
  preview();
 };
}

/* ---------- scoring and rules per path ---------- */
var FX={
 creative:['Build a weekly creative testing system','Launch new creatives every week across genuinely different concepts, tag each by angle and hook, and retire any ad whose CTR falls for 5 to 7 days.'],
 tracking:['Fix measurement first','Set up and verify Pixel and Conversions API with event deduplication, then match ad-platform results to your real orders or leads until they agree within about 10%.'],
 breakeven:['Set your break-even ROAS and daily CAC cap','Work out break-even ROAS and a daily CAC cap from order value, margin and shipping, and check them every morning.'],
 repeat:['Split first-time and repeat customers in your reporting','Report new-customer ROAS and repeat revenue separately, so you know what you can afford to pay for a new customer.'],
 channel:['Add the missing channel','Add Google search, retargeting and WhatsApp or email flows so you stop depending on one platform for every sale.'],
 webopt:['Optimise the website every month','Pick one fix a month from a conversion checklist and measure it. Small regular fixes compound.'],
 webdrop:['Find the biggest drop in your website journey','Set up a GA4 funnel from landing page to purchase so you can see exactly where people leave.'],
 runner:['Give your ads one accountable owner','One person or team should own the account, review it daily and report weekly.'],
 ctypes:['Mix your creative formats','Run reels, single images and carousels so Meta has different ideas to match to different people.'],
 structure:['Simplify the account and budget split','Run one scaling campaign and one testing campaign instead of many small ones, with a fixed budget split.'],
 landing:['Fix the offer and landing page','Put a clear offer, reviews and a single call to action above the fold, and audit checkout drop-offs.'],
 qualify:['Qualify every lead within 24 hours','Ask 3 or 4 qualifying questions in the form, then call or message within an hour so cost per lead turns into cost per client.'],
 crm:['Move lead follow-up into a CRM','Keep every lead in one pipeline with stages, an owner and a reply time so none are lost.'],
 funnel:['Test a second funnel route','Test a second route (for example a WhatsApp lead or a VSL page) against your current one.'],
 budget:['Match budget to your target','Check that your monthly budget can produce enough leads or orders for your target at a realistic cost.'],
 goal:['Set a clear 6-month goal','Write one number for month 6 (orders, leads or clients) so every decision is measured against it.'],
 cres:['Plan your creative production','Decide who makes creative, how many pieces a week, and the first four concepts before you spend.'],
 wres:['Get the website or landing page ready first','Traffic is wasted on a page that does not convert. Build a clear page with one offer and one call to action.'],
 serious:['Pick a start date and a weekly review time','Ads work when someone reviews them weekly. Pick a start date and block the time.'],
 comps:['Name 2 or 3 competitors to learn from','Competitors show you what the market already responds to and what nobody is saying.']
};
var SC={
 'd2c-ran':[['creatives',[0,5,10,16,20],'creative'],['tracking',[20,8,0],'tracking'],['breakeven',[15,8,0],'breakeven'],['repeat',[10,5,0],'repeat'],['channels',[6,4,8,10,0,4,8,10],'channel'],['webopt',[8,4,0],'webopt'],['webdrop',[7,7,7,7,7,0],'webdrop'],['runner',[3,5,2,4,0],'runner'],['ctypes',[4,2,2,5],'ctypes']],
 'd2c-new':[['budget',[8,14,18,20,6],'budget'],['goal',[12,13,15,5],'goal'],['cres',[2,8,14,20],'cres'],['wres',[0,8,16,20],'wres'],['serious',[15,12,6,2],'serious'],['comps',null,'comps']],
 'svc-ran':[['tracking',[20,8,0],'tracking'],['qualify',[15,12,6,0],'qualify'],['crm',[15,7,0],'crm'],['creatives',[0,5,10,16,20],'creative'],['ctypes',[4,2,2,5],'ctypes'],['funnel',[7,9,8,10],'funnel'],['runner',[3,5,2,4,0],'runner'],['budget',[3,6,9,10],'budget']],
 'coach-ran':null,'svc-new':null,'coach-new':null
};
SC['coach-ran']=SC['svc-ran'].map(function(x){return x.slice()});
SC['coach-ran'][5]=['funnel',[7,9,8,10,9],'funnel'];
SC['svc-new']=[['budget',[8,14,18,20,6],'budget'],['goal',[12,13,15,5],'goal'],['cres',[2,8,14,20],'cres'],['wres',[0,8,16,20,8,8,8,8,8],'wres'],['crm',[10,8,3,0],'crm'],['serious',[15,12,6,2],'serious']];
SC['coach-new']=SC['svc-new'];
function ptsOf(it){if(it[0]==='comps')return L.comps.length?10:0;var a=it[1],v=V[it[0]];return (v==null?0:(a[v]||0))}
function maxOf(it){return it[0]==='comps'?10:Math.max.apply(null,it[1])}
function score(){var s=0;SC[path()].forEach(function(it){s+=ptsOf(it)});return s}
function qualified(){return V.budget>=2&&V.budget<=3}
function isNew(){return V.ran===1}
function band(s){if(!isNew()&&s>=70&&spendCapped())return ['l','Leaking money'];if(isNew())return s<40?['u','Not ready to spend yet']:s<70?['l','Almost ready']:['r','Ready to launch'];return s<40?['u','Needs urgent fixes']:s<70?['l','Leaking money']:['r','Ready to scale']}
function scoreName(){return isNew()?'Launch Readiness Score':'Ad Health Score'}
function fixes(){
 var g={},items=SC[path()];
 items.forEach(function(it){g[it[2]]=(g[it[2]]||0)+(maxOf(it)-ptsOf(it))});
 g.structure=(g.structure||0)+(isNew()?0:4);
 var c=V.challenge;
 if(isD2C()&&isRan()){if(c===0){g.tracking+=8;g.breakeven+=6}if(c===1||c===2)g.creative+=8;if(c===3)g.structure+=12;if(c===4){g.landing=(g.landing||0)+22;g.webopt+=6}}
 if(!isD2C()&&isRan()){if(c===0){g.qualify+=8;g.funnel+=6;g.tracking+=4}if(c===1){g.creative+=10;g.tracking+=6}if(c===2){g.qualify+=10;g.crm+=8}}
 return Object.keys(g).filter(function(k){return FX[k]}).sort(function(a,b){return g[b]-g[a]}).slice(0,3);
}
function spend0(){if(V.budgetAmt>0)return V.budgetAmt;var i=V.budget==null?0:V.budget;return (IN()?SPEND0_IN:SPEND0_US)[i]}
function spendAt(m){var mul=[1,1,1.25,1.5,1.75,2];var step=IN()?5000:100;if(m===0)return Math.round(spend0());return Math.round(spend0()*mul[m]/step)*step}

/* ---------- free score: four sub-scores out of 25 and the single biggest leak (deterministic) ---------- */
/* Area weights set by Rohit: Tracking 30, Creative 30, Site/CRO 25, Retention 15 (total 100).
   Each area is the average of the scored answers that belong to it, scaled to its weight. */
var SUBS=[['Tracking and measurement','Tracking',30,['tracking','breakeven']],['Creative and content','Creative',30,['creatives','ctypes','cres','comps']],['Site and conversion','Conversion',25,['webopt','webdrop','wres','qualify','funnel','follow']],['Retention and repeat','Retention',15,['repeat','channels','crm','rflows','rrate','rtools','rreview','past','nurture']]];
var SUBX={rflows:[0,0.34,0.67,1],rrate:[0,0.34,0.67,1,null],rtools:[0.5,0.5,1,0],rreview:[1,0.5,0],past:[1,0.5,0],nurture:[0,0.5,1],follow:[1,0.75,0.4,0]};
var LEAK={
 Tracking:'Your biggest leak is tracking. You cannot see which ads actually make money, so every budget call is a guess. Fix Pixel and Conversions API events before you spend another rupee on creative, because nothing else compounds until this is right.',
 Creative:'Your biggest leak is creative. You are running too few variations to learn anything, so the algorithm never finds your buyer. Your plan starts with a weekly creative test, not a bigger budget.',
 Conversion:'Your biggest leak is the site. Traffic is arriving and leaving, and the fix is on the page, not in the ad account. Your plan starts with the drop-off points that cost the most orders.',
 Retention:'Your biggest leak is repeat purchase. You are paying to acquire customers you never sell to twice. Your plan starts with the post-purchase sequence that turns one order into three.'
};
function itemFrac(k){
 var it=null;SC[path()].forEach(function(x){if(x[0]===k)it=x});
 if(k==='comps')return (L.comps&&L.comps.length)?1:null;     // skipped: unknown, not zero
 if(it){var v=V[k];if(v==null)return null;var mx=maxOf(it);return mx?((it[1][v]||0)/mx):null}
 var a=SUBX[k];if(!a||V[k]==null)return null;var f=a[V[k]];return f==null?null:f}
function subScores(){var ord=order();return SUBS.map(function(g){var t=0,n=0;g[3].forEach(function(k){if(ord.indexOf(k)<0)return;var f=itemFrac(k);if(f==null)return;t+=f;n++});return {name:g[0],key:g[1],max:g[2],known:n>0,pts:n?Math.round(g[2]*t/n):Math.floor(g[2]/2)}})}   // no answers in an area: neutral half of its weight
function biggestLeak(subs){var lo=null;subs.forEach(function(x){if(x.known&&(lo===null||(x.max-x.pts)>(lo.max-lo.pts)))lo=x});return lo}   // most points lost wins; ties go to the earlier area; unknown areas are never named
/* Never-ran paths: no leak sentence, three first moves instead. */
var ZERO={h:'Starting from zero',moves:['Set up Pixel and Conversions API, so every order is counted from day one.','Build three creative angles to test against each other.','Run one offer test before you scale spend.'],close:'Every new account starts here. The week-by-week plan for your category is in your strategy.'};
/* Spend cap: a lead spending under this per month never lands in "Ready to scale", whatever the sub-scores say.
   TODO(Rohit): the limit is in rupees, so it applies to Indian-market leads only. What is the limit for other currencies? */
var SPEND_CAP_INR=60000;
function spendCapped(){return !isNew()&&IN()&&V.budgetAmt>0&&V.budgetAmt<SPEND_CAP_INR}
function pathLabel(){return {'d2c-ran':'a D2C brand that has run ads without the results it wanted','d2c-new':'a D2C brand getting started with ads','svc-ran':'a service business that has run ads without the results it wanted','svc-new':'a service business getting started with ads','coach-ran':'a coach or consultant who has run ads without the results wanted','coach-new':'a coach or consultant getting started with ads'}[path()]}

/* ---------- preview (free) ---------- */
/* free preview of the first section of the strategy: three real insights, the rest locked. The locked part is drawn as blurred bars under the real section headings, so none of the paid text is in the page. */
function previewCard(){
 var pk=PACK(),c=L.comps||[];
 var ins=['In '+esc(catName())+', the opening is usually <b>'+esc(pk.gap)+'</b>. Lead your ads and pages with what competitors do not show.',esc(mkt().note),c.length?'You named '+esc(c.slice(0,3).join(', '))+'. Your plan reviews their live Meta and Google ads side by side.':'You skipped competitor names, so this part is left open. Add two or three names and your plan completes it.'];
 var lock=['What each competitor is running right now','Their offers, hooks and formats','Where they are weak','Your response: angles to test first'];
 return '<div class="card prev"><div class="eyebrow">Now the solution</div><h3>Your strategy starts with competition analysis</h3><p class="small" style="margin:0 0 6px">Three things from it, free:</p><ul class="ins">'+ins.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'+
  '<div class="lockbox"><span class="locktag"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7" rx="2" fill="#5E17EB"/><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="#5E17EB" stroke-width="1.6"/></svg> The rest opens when you unlock your strategy</span>'+
  lock.map(function(t){return '<div class="lk1"><h5>'+t+'</h5><div class="bars" aria-hidden="true"><i></i><i></i><i class="s"></i></div></div>'}).join('')+'</div>'+
  '<p class="small" style="margin:12px 0 0">After that: focus groups and ad angles, content plan, '+(isD2C()?'website fixes':'lead funnel')+', retention and your 6-month roadmap.</p></div>'}
function preview(){
 setBar(100);ev('ResultViewed');clearProg();setTitle('Your score');
 var s=score(),b=band(s),C=2*Math.PI*52,off=C*(1-s/100),subs=subScores(),lk=isNew()?null:biggestLeak(subs);
 var inc=deckIncludes(),cost=inc.pop();
 var rows=subs.map(function(x){return '<div class="sb'+(lk&&lk.key===x.key?' lk':'')+'"><span class="sl">'+x.name+'</span><div class="sbar" role="meter" aria-label="'+x.name+'" aria-valuemin="0" aria-valuemax="'+x.max+'" aria-valuenow="'+x.pts+'"><i style="width:'+Math.round(100*x.pts/x.max)+'%"></i></div><b>'+x.pts+'/'+x.max+'</b>'+(x.known?'':'<em class="small">Not enough answers</em>')+'</div>'}).join('');
 var h='<div class="screen"><div class="eyebrow">Your '+scoreName()+'</div><h2 class="q">'+esc(L.name.split(' ')[0])+', your score is ready.</h2>'+
 '<svg class="ring" width="150" height="150" viewBox="0 0 120 120" role="img" aria-label="Score '+s+' out of 100"><circle cx="60" cy="60" r="52" fill="none" stroke="#E8E5F0" stroke-width="11"/><circle cx="60" cy="60" r="52" fill="none" stroke="#5E17EB" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 60 60)"/><text x="60" y="64" text-anchor="middle" font-size="30" font-weight="800" fill="#14082E" font-family="Open Sans,sans-serif">'+s+'</text><text x="60" y="82" text-anchor="middle" font-size="11" fill="#5F5B6B" font-family="Open Sans,sans-serif">out of 100</text></svg>'+
 '<div style="text-align:center"><span class="band '+b[0]+'">'+b[1]+'</span></div>'+
 '<div class="subs" role="group" aria-label="Your score by area">'+rows+'</div>'+
 (spendCapped()&&s>=70?'<p class="small" style="text-align:center;margin:8px 0 0">Your ad spend is under ₹60,000 a month, so your plan fixes the base before it scales.</p>':'')+
 (isNew()?'<div class="leak" aria-live="polite"><h4>'+ZERO.h+'</h4><ol class="mv">'+ZERO.moves.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol><p class="small">'+ZERO.close+'</p></div>':lk?'<div class="leak" aria-live="polite"><p>'+LEAK[lk.key]+'</p><p class="small">That is one of three. The other two, and the fix for each, are in your plan.</p></div>':'<p style="text-align:center;color:var(--muted)">Most accounts at your stage have a few fixable leaks. Your strategy shows exactly where yours are and how to close them, step by step.</p>')+
 previewCard()+
 '<div class="next3"><h4>What happens next</h4><ol><li>You pay ₹588.82 securely (₹499 + 18% GST).</li><li>Your 6-month strategy opens on this page straight away.</li><li>A copy goes to your WhatsApp and email within 15 minutes, and you can book a strategy call from inside the plan.</li></ol></div>'+
 '<div class="card" style="text-align:center"><p class="costline">Also included: '+cost.charAt(0).toLowerCase()+cost.slice(1)+'.</p><div class="price">₹499 <small>+ 18% GST</small></div><p class="small">One-time payment. Instant access on this page, plus a copy on WhatsApp and email.</p><button class="btn" id="pay">Unlock my 6-month strategy</button><p class="small" style="margin-top:10px">UPI, cards and netbanking. Secure payment by Cashfree.</p></div>'+
 '<div class="card"><h4 style="margin-bottom:8px">Your strategy for '+esc(L.brand)+' includes</h4><ul class="incl">'+inc.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>'+
 '<div class="card pgex"><h4>What a page in your plan looks like</h4><picture><source srcset="/sample-plan.webp" type="image/webp"><img class="pgimg" src="/sample-plan.png" width="488" height="1056" loading="lazy" alt="A page from a real Emveto strategy: why focus groups matter on Meta now, then one buyer persona with who they are, why they buy, how the brand stands apart and three ad angles."></picture><p class="small">A page from a real strategy (client details hidden). Yours is built from your own answers.</p></div>'+
 /* No refund line: there is no refund policy. */
 '<div class="card faq"><h4>Common questions</h4><h5>How long does my strategy take?</h5><p>Instantly on the page, plus a copy on WhatsApp and by email.</p><h5>Is this generic advice?</h5><p>No. The groups, hooks and messages in your plan are built from your own answers, including your category, spend and numbers.</p><h5>What if my ads already work?</h5><p>Then the plan is about scale: which audiences to add, what to test next, and where the budget is leaking.</p></div></div>';
 root.innerHTML=h;
 $('#pay').onclick=checkout;
 var lv=document.createElement('div');lv.className='sr';lv.setAttribute('role','status');lv.setAttribute('aria-live','polite');root.appendChild(lv);setTimeout(function(){lv.textContent='Your '+scoreName()+' is '+s+' out of 100. '+b[1]+'.'},400);
}
function checkout(){
 ev('InitiateCheckout','value 499 + GST');
 var gst=499*0.18,tot=499+gst;
 $('#sheet').innerHTML='<h3 style="margin-bottom:4px">Checkout</h3><p class="small">Prototype only: no real payment happens. The live version opens Cashfree here.</p>'+
 '<div class="sum"><span>6-month growth strategy</span><span>₹499.00</span></div><div class="sum"><span>GST (18%)</span><span>₹'+gst.toFixed(2)+'</span></div><div class="sum t"><span>Total</span><span>₹'+tot.toFixed(2)+'</span></div>'+
 '<button class="btn" id="ok" style="margin-top:14px">Simulate successful payment</button><button class="btn2" id="cx">Cancel</button>';
 $('#modal').setAttribute('aria-label','Checkout');$('#modal').classList.add('on');
 $('#cx').onclick=function(){$('#modal').classList.remove('on')};
 $('#ok').onclick=function(){
  $('#modal').classList.remove('on');st.paid=true;
  if(!st.deadline){try{var d=+localStorage.getItem('emv_offer_deadline');if(d>Date.now())st.deadline=d}catch(e){}}
  if(!st.deadline){st.deadline=Date.now()+72*3600*1000;try{localStorage.setItem('emv_offer_deadline',String(st.deadline))}catch(e){}}
  ev('Purchase','value 499, server-side from Cashfree webhook with event_id');ev('Report unlocked + WhatsApp message 2 queued');
  openDeck();
 };
}

/* ---------- accessibility: focus moves to the new heading each step, dialogs take and return focus, Escape closes, skip link ---------- */
(function(){
 try{
  new MutationObserver(function(){var t=root.querySelector('h2,h1');if(t){t.tabIndex=-1;try{t.focus({preventScroll:true})}catch(e){t.focus()}}}).observe(root,{childList:true});
  var sk=$('#skip2main');if(sk)sk.onclick=function(ev2){ev2.preventDefault();var t=root.querySelector('h2,h1')||root;t.tabIndex=-1;t.focus()};
  var md=$('#modal'),back=null;
  new MutationObserver(function(){
   if(md.classList.contains('on')){back=document.activeElement;var f=md.querySelector('#sheet h3');if(f){f.tabIndex=-1;f.focus()}}
   else if(back){try{back.focus()}catch(e){}back=null}
  }).observe(md,{attributes:true,attributeFilter:['class']});
  document.addEventListener('keydown',function(ev2){
   if(!md.classList.contains('on'))return;
   if(ev2.key==='Escape'){var c=$('#cx')||$('#spadd');if(c)c.click();return}
   if(ev2.key==='Tab'){var els=[].filter.call(md.querySelectorAll('button,a[href],input'),function(x){return !x.disabled&&x.offsetParent});if(!els.length)return;var a=els[0],z=els[els.length-1];
    if(ev2.shiftKey&&(document.activeElement===a||document.activeElement===md.querySelector('#sheet h3'))){ev2.preventDefault();z.focus()}else if(!ev2.shiftKey&&document.activeElement===z){ev2.preventDefault();a.focus()}}
  });
 }catch(e){}
})();
