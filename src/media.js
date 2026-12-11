/* ---------- media plan: 30-day table and 6-month projection, in Emveto's sheet format ---------- */
function monthNames(){var d=new Date(),o=[];d=new Date(d.getFullYear(),d.getMonth()+1,1);for(var i=0;i<6;i++){o.push(d.toLocaleString('en-GB',{month:'long',year:'numeric'}));d=new Date(d.getFullYear(),d.getMonth()+1,1)}return o}
function heroList(){var h=String(V.hero||'').split(/,|\band\b|\n|;|\+/).map(function(s){return s.trim()}).filter(function(s){return s.length>1});return h.slice(0,3)}
function pct(n,t){return t?Math.round(n/t*100)+'%':'0%'}
function mediaAud(){
 var m=mktName(),ag=isD2C()?'25 to 44':'28 to 55';
 return tbl(['Audience','Setting'],[['Location',esc(m)],['Age',ag+' (broad; creative does the targeting)'],['Gender','All, then narrow only if your buyers skew'],['Interests to test','Ideas to check inside Ads Manager for '+esc(catName())+(heroList().length?', around '+esc(heroList().join(', ')):'')],['Excluded','Existing customers (for prospecting), employees'],['Custom audiences','Site visitors, social engagers, video viewers, '+(isD2C()?'add-to-cart and checkout abandoners':'form and WhatsApp enquirers')]])}
function d2cMedia(){
 var s0=spendAt(0),small=s0<(IN()?100000:1500),aov=V.aov||priceMid(),base=(RLO()[0]+RHI()[0])/2;
 var R=small?[['ASC (Advantage+ Sales) | Interest','Product Based Testing','Reels',.4,.94],['ASC | Interest','Founder, UGC, reviews and creator videos','Reels',.4,.96],['Retargeting | MOF and BOF','Urgency and reminders (true urgency only)','Offer carousel, static, catalogue',.2,1.15]]:
 [['ASC (Advantage+ Sales) | Interest','Product Based Testing','Reels',.2,.94],['ASC | Interest','Founder, UGC, reviews and creator videos','Reels',.2,.96],['ASC | Broad','Offer','Reels, carousel, static',.2,1.02],['TOF | Interest','Personalised ads (excluding custom audiences)','Reels',.2,.93],['MOF and BOF | Retargeting','Urgency and reminders (true urgency only)','Offer carousel, static, catalogue',.2,1.15]];
 var tS=0,tR=0,tO=0,rows=R.map(function(r){var sp=s0*r[3],rev=sp*base*r[4],o=rev/aov;tS+=sp;tR+=rev;tO+=o;return [esc(r[0]),esc(r[1]),esc(r[2]),money(sp/30),money(sp),(base*r[4]).toFixed(1)+'x',money(rev),Math.round(o),money(sp/Math.max(o,1))]});
 rows.push(['<b>TOTAL</b>','','','<b>'+money(tS/30)+'</b>','<b>'+money(tS)+'</b>','<b>'+(tR/tS).toFixed(1)+'x</b>','<b>'+money(tR)+'</b>','<b>'+Math.round(tO)+'</b>','<b>'+money(tS/Math.max(tO,1))+'</b>']);
 var h='<h3>Next 30 days: campaigns</h3><p class="small">Daily budget × 30 = monthly. Revenue is planning ROAS × spend. Orders are revenue divided by your average order value of '+money(aov)+'.</p>'+tbl(['Campaign','Ad set focus','Creative','Daily budget','Monthly budget','Planning ROAS','Planning revenue','Orders','CAC'],rows);
 var hl=heroList();
 if(hl.length){var sp=hl.length===1?[100]:hl.length===2?[70,30]:[60,20,20];h+='<h3>Budget split by product</h3>'+tbl(['Product','Share','Monthly budget','Why'],hl.map(function(p,i){return [esc(p),sp[i]+'%',money(tS*sp[i]/100),i===0?'Your lead product: most proven demand':'Tested after the lead product earns trust']}))}
 return h+'<h3>Audience</h3>'+mediaAud();
}
function d2cSix(){
 var M=monthNames(),aov=V.aov||priceMid(),rr=[0,.08,.10,.12,.15,.18],rows=[],sp,rev,o,rep,tot,prev=0;
 for(var m=0;m<6;m++){sp=spendAt(m);if(m>=1&&m<=3)sp=Math.round(sp*1);var r=(RLO()[m]+RHI()[m])/2,a=aov*(m>=2?Math.pow(1.05,m-1):1);rev=sp*r;o=rev/a;rep=rev*rr[m];
  rows.push([M[m],money(sp),money(rev),r.toFixed(1)+'x',Math.round(o),money(sp/Math.max(o,1)),money(a),Math.round(rr[m]*100)+'%',money(rep),money(rev+rep),((rev+rep)/sp).toFixed(1)+'x'])}
 return '<h3>6-month projection</h3><p class="small">Budget rises only while tracking is clean and CAC stays under your cap. Order value rises 5% a month from month 3 through bundles and upsells. Repeat rates are planning assumptions, to be replaced with your real cohorts.</p>'+tbl(['Month','Amount spent','Revenue','ROAS','Orders','CAC','AOV','Repeat rate','Repeat sales','Total sales','Overall ROAS'],rows)}
function leadMedia(){
 var s0=spendAt(0),fk=funnelKey(),names=['Meta lead form → Bookings','Website form → Bookings','WhatsApp enquiry → Bookings'],ch=fk===1?1:fk===2?2:0,r=cplRange(),mid=(r[0]+r[1])/2,pk=PACK(),cm=(pk.conv[0]+pk.conv[1])/2;
 var F=[[0,'Meta','Lead form → Bookings','Reels, static',.55,1,.12],[1,'Meta','Website form → Bookings','Reels, static',.55,1.15,.06],[2,'Meta','WhatsApp enquiry → Bookings','Reels, click to WhatsApp',.55,.9,.10]];
 var sh=[ch===0?.5:.25,ch===1?.5:.25,ch===2?.5:.25];
 var rows=[],tS=0,tL=0,tC=0;
 F.forEach(function(f,i){var sp=s0*sh[i],cpl=mid*f[5],cpc=cpl*f[6],cl=sp/cpc,ld=sp/cpl,cu=ld*cm/100;tS+=sp;tL+=ld;tC+=cu;
  rows.push([f[1],esc(mktName()),esc(f[2]+(i===ch?' (your chosen route)':'')),f[3],'Leads',money(sp/30),money(sp),mS(cpc),Math.round(cl),Math.round(f[6]*100)+'%',Math.round(ld),mS(cpl),cm.toFixed(1)+'%',cu<1?'under 1':cu.toFixed(1),money(sp/Math.max(cu,.5))])});
 rows.push(['<b>TOTAL</b>','','','','','<b>'+money(tS/30)+'</b>','<b>'+money(tS)+'</b>','','','','<b>'+Math.round(tL)+'</b>','<b>'+mS(tS/tL)+'</b>','','<b>'+tC.toFixed(1)+'</b>','<b>'+money(tS/Math.max(tC,.5))+'</b>']);
 return '<h3>Next 30 days: funnels</h3><p class="small">Cost per lead and lead-to-client rates are category assumptions for '+esc(mktName())+', not your results. Your chosen route gets half the budget. Replace the assumptions with your real numbers on the strategy call.</p>'+tbl(['Platform','Location','Funnel','Media type','KPI','Daily budget','Monthly budget','CPC','Clicks','Click to lead','Leads','Cost per lead','Lead to client','Clients','Cost per client'],rows)+'<h3>Audience</h3>'+mediaAud();
}
function leadSix(){
 var M=monthNames(),r=cplRange(),pk=PACK(),rows=[];
 for(var m=0;m<6;m++){var s=spendAt(m),lf=LF()[m],cpl=(r[0]+r[1])/2/lf,ld=s/cpl,cm=(pk.conv[0]+pk.conv[1])/2/100,cu=ld*cm;rows.push([M[m],money(s),Math.round(ld),mS(cpl),(cm*100).toFixed(1)+'%',cu<1?'under 1':cu.toFixed(1),money(s/Math.max(cu,.5))])}
 return '<h3>6-month projection</h3><p class="small">Early months run at a higher cost per lead while the account learns. Budget rises only while cost per lead holds.</p>'+tbl(['Month','Amount spent','Leads','Cost per lead','Lead to client','Clients','Cost per client'],rows)}
function pMedia(){
 var h='<h2>Media plan for '+esc(L.brand)+'</h2><p class="lede">The first 30 days and the six months after, set out campaign by campaign. These are planning figures built from your budget, price and category, so you can see how the money is meant to move.</p>';
 var r0=V.revAmt>0?V.revAmt:(isD2C()&&V.nownum>0?V.nownum:0),sp0=spendAt(0);
 if(r0>0&&sp0>0){var ao=V.aov||priceMid(),rows0=[['Monthly revenue today',money(r0)],['Ad budget in your plan, month 1',money(sp0)],['Revenue for every '+(IN()?'₹1':'$1')+' of ad budget',(r0/sp0).toFixed(1)+'x (blended: includes sales that did not come from ads)']];
  if(isD2C()&&ao>0)rows0.push(['Orders a month at your order value',String(Math.round(r0/ao))]);
  h+='<h3>Where you start</h3><p class="small">The revenue you gave us. It anchors the ROAS and CAC planning below, which are estimates until your ad account numbers replace them.</p>'+tbl(['Measure','Value'],rows0)}
 h+=isD2C()?d2cMedia()+d2cSix():leadMedia()+leadSix();
 return h+call('Planning estimates, not guarantees. They are built from your answers and category assumptions, and are replaced with your real numbers once tracking is live.',true)}
