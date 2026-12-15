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
/* ---------- unit economics: break-even ROAS, CAC and profit and loss ---------- */
function FIN(){return {cogs:(V.cogs>0?V.cogs:40)/100,given:V.cogs>0,ship:IN()?50:6,pg:.02,rto:.03,rtoCost:IN()?100:10}}
function netU(a){var f=FIN();return a-a*f.cogs-f.ship-a*f.pg-f.rto*f.rtoCost}
function beR(a){var n=netU(a);return n>0?a/n:null}
function xr(v){return v==null?'not reachable':v.toFixed(2)+'x'}
function sgn(n){return (n<0?'−':'+')+money(Math.abs(n))}
function simSix(kR,kRep){
 var aov=V.aov||priceMid(),rr=[0,.08,.10,.12,.15,.18],o=[],cum=0;
 for(var m=0;m<6;m++){var sp=spendAt(m),r=(RLO()[m]+RHI()[m])/2*kR,a=aov*(m>=2?Math.pow(1.05,m-1):1),rev=sp*r,ord=rev/a,rp=rev*rr[m]*kRep,rord=rp/a,net=netU(a),pr=(ord+rord)*net-sp;cum+=pr;
  o.push({m:m,sp:sp,a:a,r:r,rev:rev,ord:ord,cac:sp/Math.max(ord,1),rr:rr[m]*kRep,rep:rp,or:(rev+rp)/sp,be:beR(a),pr:pr,cum:cum,net:net})}
 return o}
function firstProfit(S){for(var i=0;i<S.length;i++)if(S[i].pr>0)return monthNames()[i];return 'Not within 6 months'}
function lowest(S){var lo=0;S.forEach(function(x){if(x.cum<lo)lo=x.cum});return lo}
function pnChart(title,sub,labels,vals){
 var w=640,h=250,l=64,r=10,t=20,b=34,mx=Math.max.apply(null,vals.concat([1])),mn=Math.min.apply(null,vals.concat([-1])),rng=mx-mn,Y=function(v){return t+(h-t-b)*(mx-v)/rng},bw=(w-l-r)/vals.length*.58,X=function(i){return l+(w-l-r)*(i+.5)/vals.length};
 var k=function(v){var a=Math.abs(v);return (v<0?'−':'')+(IN()?(a>=1e5?(a/1e5).toFixed(1)+'L':Math.round(a/1000)+'k'):(a>=1000?(a/1000).toFixed(1)+'k':Math.round(a)))};
 var bars=vals.map(function(v,i){var y=Y(Math.max(v,0)),hh=Math.abs(Y(v)-Y(0));return '<rect x="'+(X(i)-bw/2)+'" y="'+y+'" width="'+bw+'" height="'+Math.max(hh,1)+'" rx="4" fill="'+(v<0?'#B5533C':'#1F8A4C')+'"/><text x="'+X(i)+'" y="'+(v<0?Y(v)+14:Y(v)-5)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#14082E">'+k(v)+'</text><text x="'+X(i)+'" y="'+(h-10)+'" text-anchor="middle" font-size="11" fill="#5F5B6B">'+labels[i]+'</text>'}).join('');
 return '<div class="card"><h4>'+title+'</h4><p class="small" style="margin:0 0 6px">'+sub+'</p><svg viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto" role="img" aria-label="'+esc(title)+'"><line x1="'+l+'" x2="'+(w-r)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#CFC8E6"/>'+bars+'</svg></div>'}
function bePlan(){
 var f=FIN(),aov=V.aov||priceMid(),S=simSix(1,1),A=[aov,S[2].a,S[5].a],LB=['today','month 3 plan','month 6 plan'];
 var row=function(l,fn){return [l].concat(A.map(fn))};
 var h='<h3>Break-even ROAS and CAC</h3><p class="small">Break-even is the point where an order pays for its product, delivery, fees and the ad that brought it. Below it, every order loses money.</p>'+
 tbl(['Per order, before ads'].concat(A.map(function(a,i){return money(a)+' AOV ('+LB[i]+')'})),[
  row('Order value',function(a){return money(a)}),
  row('Product cost (COGS) at '+Math.round(f.cogs*100)+'%'+(f.given?'':' (typical figure)'),function(a){return '−'+money(a*f.cogs)}),
  row('Shipping (assumed '+money(f.ship)+')',function(a){return '−'+money(f.ship)}),
  row('Payment fees at 2% (assumed)',function(a){return '−'+money(a*f.pg)}),
  row('Returns: 3% × '+money(f.rtoCost)+' (assumed)',function(a){return '−'+money(f.rto*f.rtoCost)}),
  row('<b>Net before ads = break-even CAC</b>',function(a){return '<b>'+money(netU(a))+'</b>'}),
  row('<b>Break-even ROAS</b> = AOV ÷ net before ads',function(a){return '<b>'+xr(beR(a))+'</b>'})
 ])+'<p class="small">'+(f.given?'COGS is the figure you gave us. ':'You did not give a COGS figure, so we used 40% as a typical starting point. ')+'Shipping, payment fees and returns are our assumptions. Replace them with your actuals and the plan updates.</p>';
 var plan=S[0],gap=plan.r<(plan.be||0);
 h+=call('<b>What this means.</b> At your current order value, break-even ROAS is <b>'+xr(beR(aov))+'</b>, which means you can spend at most <b>'+money(netU(aov))+'</b> you can spend to win one customer. Month 1 is planned at '+plan.r.toFixed(1)+'x'+(plan.be?(gap?', below break-even, so it is a learning month that loses money.':', above break-even.'):'.')+' The gap closes with lower CAC, a higher order value and repeat orders.');
 return h}
function d2cSix(){
 var M=monthNames(),S=simSix(1,1),rows=S.map(function(x,i){return [M[i],money(x.sp),money(x.cac),money(x.a),Math.round(x.ord),money(x.rev),x.r.toFixed(1)+'x',Math.round(x.rr*100)+'%',money(x.rep),'<b>'+x.or.toFixed(1)+'x</b>',xr(x.be),'<b>'+sgn(x.pr)+'</b>',sgn(x.cum)]});
 var lossN=S.filter(function(x){return x.pr<0}).length,lo=lowest(S);
 var h='<h3>6-month projection with profit and loss</h3><p class="small">Budget rises only while tracking is clean and CAC stays under your cap. Order value rises 5% a month from month 3 through bundles and upsells. Profit = (orders + repeat orders) × net before ads − ad spend, before agency fees and tools. Repeat orders carry no ad cost. Repeat rates are planning assumptions, to be replaced with your real cohorts.</p>'+
 tbl(['Month','Ad spend','CAC','AOV','Orders','Ad revenue','Ad ROAS','Repeat rate','Repeat revenue','Overall ROAS','Break-even ROAS','Profit or loss','Cumulative'],rows)+
 '<div class="grid2">'+pnChart('Profit or loss by month','After ad spend',M.map(function(x){return x.split(' ')[0].slice(0,3)}),S.map(function(x){return x.pr}))+pnChart('Cumulative result','Where the investment bottoms out',M.map(function(x){return x.split(' ')[0].slice(0,3)}),S.map(function(x){return x.cum}))+'</div>';
 h+=call('<b>What the numbers say.</b> '+(lossN?'Months 1 to '+lossN+' lose money. ':'Every month is profitable before fees. ')+'The first profitable month is <b>'+firstProfit(S)+'</b>. The deepest cumulative position is <b>'+(lo<0?sgn(lo):'never below zero')+'</b>, and by month 6 the cumulative result is <b>'+sgn(S[5].cum)+'</b>. This is before agency fees, tools and your overheads.');
 var C=simSix(.8,.7),T=simSix(1.15,1.2);
 h+='<h3>Three scenarios</h3>'+tbl(['','Conservative','Expected','Stretch'],[
  ['What changes','ROAS 20% lower, repeat 30% lower','As above','ROAS 15% higher, repeat 20% higher'],
  ['Month 1 ad ROAS',C[0].r.toFixed(1)+'x',S[0].r.toFixed(1)+'x',T[0].r.toFixed(1)+'x'],
  ['Month 6 overall ROAS',C[5].or.toFixed(1)+'x',S[5].or.toFixed(1)+'x',T[5].or.toFixed(1)+'x'],
  ['First profitable month',firstProfit(C),firstProfit(S),firstProfit(T)],
  ['Deepest cumulative loss',lowest(C)<0?money(Math.abs(lowest(C))):'None',lo<0?money(Math.abs(lo)):'None',lowest(T)<0?money(Math.abs(lowest(T))):'None'],
  ['Cumulative at month 6',sgn(C[5].cum),sgn(S[5].cum),sgn(T[5].cum)]
 ])+'<h3>What has to be true</h3>'+tbl(['Lever','Needed by month 5','How we watch it'],[['Blended CAC','About '+money(S[4].cac)+' or lower','Weekly, by campaign'],['Order value','About '+money(S[4].a)+' or higher','Share of orders with a bundle'],['Repeat purchase rate','About 15%, rising to 18%','Cohorts by first-order month'],['Overall ROAS','Above '+xr(S[4].be),'Weekly, against break-even']],'Decision gate in month 3: if blended CAC is still above '+money(S[1].be?S[1].a/S[1].be:netU(S[1].a))+' (your break-even CAC), re-plan the creative and the offer before adding spend.');
 return h}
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
 h+=isD2C()?bePlan()+d2cMedia()+d2cSix():leadMedia()+leadSix();
 return h+call('Planning estimates, not guarantees. They are built from your answers and category assumptions, and are replaced with your real numbers once tracking is live.',true)}
