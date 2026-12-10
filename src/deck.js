/* ---------- helpers ---------- */
function tbl(cols,rows){return '<div class="tw"><table><thead><tr>'+cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
function lis(a){return '<ul class="notes">'+a.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'}
function call(t,w){return '<div class="call'+(w?' warn':'')+'">'+t+'</div>'}
function sample(t){return '<div class="sample">'+t+'</div>'}
function domainOf(s){var m=String(s).match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9\-]+(?:\.[a-z0-9\-]+)+)/i);return m?m[1].toLowerCase():''}
function adlib(n){var c=mkt().cc;return 'https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country='+c+'&q='+encodeURIComponent(n)+'&search_type=keyword_unordered'}
function gtc(d){return 'https://adstransparency.google.com/?region=anywhere&domain='+encodeURIComponent(d)}
function mS(n){return IN()?inr(n):'$'+(n<20?n.toFixed(1):Math.round(n).toLocaleString('en-US'))}
function cplRange(){var p=PACK().cpl,m=mkt().mult;return IN()?[p[0],p[1]]:[p[0]*m/85,p[1]*m/85]}
function priceMid(){var i=V.price==null?1:V.price;return (IN()?PRICE_IN:PRICE_US)[i]}
function healthFlag(){return PACK().flag==='health'||(isD2C()&&(V.cat===2||V.cat===3))}
function flagText(){var f=PACK().flag;if(isD2C())f=(V.cat===2||V.cat===3)?'health':'';return f?FLAGS[f]:''}
var TYPEWORD=function(){return isD2C()?'brand':V.bt===1?'business':'practice'};
function deckIncludes(){var a=['Competition analysis from the competitors you named','Focus groups and ad angles for '+esc(catName())+' in '+esc(mktName()),'Content pillars and a weekly Meta creative plan',isD2C()?'A website conversion checklist (CRO), starting where you lose people':'Your lead funnel, step by step','Retention and follow-up plan','Growth vision: next 30 days, 6-month roadmap and projections','What Emveto would cost, if you want expert help'];return a}

/* ---------- tab 1 and 2: same for everyone ---------- */
function pAbout(){return '<h2>About Emveto</h2><p class="lede">Emveto is a performance marketing agency for ambitious D2C brands, service businesses and coaches, with work across India, the UAE, the USA, the UK and Australia. Founders Dharmik Shah and Rohit Mukherjee stay close to every project.</p>'+
 '<div class="g3"><div class="dcard"><h4>Meta and Google ads</h4><p>Strategy, creative direction and daily optimisation.</p></div><div class="dcard"><h4>Creatives and UGC</h4><p>An in-house creative team with a weekly testing rhythm.</p></div><div class="dcard"><h4>Website and retention</h4><p>Shopify development, conversion work, WhatsApp and email flows.</p></div></div>'+
 sample('Sample: the live version reuses the full "About Emveto" tab here: publications, client logos, testimonials, founders and case-study reels.')}
function pVs(){var r=[['Team','Dedicated ads and creative POCs for your business','Shared account managers across many clients'],['Starting fee','₹25,000 a month to begin','Often higher fees, or hidden add-ons'],['Communication','WhatsApp group with the founders','Ticket or weekly email updates'],['Creatives','In-house creative team','Creatives outsourced or extra cost'],['Oversight','Dedicated strategy supervisor per project','One person does strategy and execution'],['Before launch','Audit of user journey, website and creatives first','Campaigns launched straight away'],['Reporting','Daily reporting, weekly review, monthly analysis meetings','Monthly report only']];
 return '<h2>Emveto vs another agency</h2><div class="vs"><div class="vs-r h"><div></div><div class="e">Emveto</div><div class="o">Typical agency</div></div>'+r.map(function(x){return '<div class="vs-r"><div class="k">'+x[0]+'</div><div class="e">'+x[1]+'</div><div>'+x[2]+'</div></div>'}).join('')+'</div>'}

/* ---------- competition analysis (competitor-analyzer method) ---------- */
function pComp(){
 var c=L.comps,h='<h2>Competition analysis</h2><p class="lede">Based on the competitors you named, for the '+esc(mktName())+' market. Open each brand’s live ads in the ad libraries and compare them with the notes below.</p>';
 if(!c.length)h+=call('You did not name competitors. Add two or three and we will cover them in a refreshed plan.',true);
 else h+=tbl(['Competitor','Meta Ad Library','Google Ads Transparency','Website'],c.map(function(n){var d=domainOf(n);return ['<b>'+esc(n)+'</b>','<a href="'+adlib(n)+'" target="_blank" rel="noopener">Open ads</a>',d?'<a href="'+gtc(d)+'" target="_blank" rel="noopener">Open ads</a>':'Search by their website domain',d?esc(d):'Add their website to review it']}));
 h+=call('<b>Not collected in this report:</b> both ad libraries need a live browser session, and Meta does not show spend or performance outside the EU and UK. We show no ad counts or rates from memory. Use the links above, and the table below as your checklist.',true);
 h+='<h3>What to compare, brand by brand</h3>'+tbl(['Question','What to look for','What it tells you'],[
  ['Creative frequency','How many new ads launched in the last 7, 30 and 90 days, and any launch bursts','How fast competitors refresh creative. Your minimum pace.'],
  ['Media types','Share of reels, single images, carousels and creator ads','Which formats are worth testing first'],
  ['Hooks and angles','Price, problem-solution, proof, founder story, gifting or urgency','Angles that are crowded, and gaps you can own'],
  ['Offers','Discount, bundle, free trial, consultation, deadline','Whether you must match an offer or beat it with proof'],
  ['CTAs and landing pages',isD2C()?'Shop Now vs Learn More. Home, collection, product or offer page':'Book Now vs Learn More. Lead form, WhatsApp, VSL or landing page','How close the ad promise is to the page it opens'],
  ['Longest-running ads','Active ads running for months, or many versions of one idea','Likely winners. A signal, not proof.']]);
 h+='<h3>Website comparison checklist</h3>'+tbl(['Area','Check on their site and on yours'],[['First screen','Is the offer clear within five seconds?'],['Trust','Reviews, press, certifications, guarantee, real photos'],[isD2C()?'Policies':'Next step',isD2C()?'Shipping, returns and COD clarity':'Is there one clear way to book, and how long does it take?'],['Mobile','Does it load fast and read well on a phone?'],['Pop-ups and capture','Does lead capture help or get in the way?']]);
 h+='<h3>The gap to own</h3>'+call('In '+esc(catName())+', the opening is usually <b>'+esc(PACK().gap)+'</b>. Build ads and pages around what the competitors you named do not show.');
 h+=sample('Sample: in the live version, a summary of each competitor’s homepage positioning, offer and proof is written into this tab from their website.');
 return h}

/* ---------- focus groups and ad angles (persona-builder method) ---------- */
function stageRow(p,k){
 var pk=PACK(),cta=isD2C()?'shop now':pk.cta;
 var tof=['<b>Hook:</b> '+esc(p[2]),'Formats: a reel and a single image','Goal: attention from people who do not know you'];
 var mof=['Education and proof: '+esc(pk.pil[0][0].toLowerCase())+' and '+esc(pk.pil[1][0].toLowerCase()),'Answer the main doubt before they ask','Retarget people who watched or visited'];
 var bof=[isD2C()?'A real offer you already run, plus returns or COD reassurance':'A clear next step: '+esc(cta)+', with what happens next','Urgency only if it is true','CTA: '+esc(cta)];
 return [tof,mof,bof]}
function pFocus(){
 var pk=PACK(),h='<h2>Focus groups and ad angles</h2><p class="lede">Built for <b>'+esc(catName())+'</b> in <b>'+esc(mktName())+'</b>'+(isD2C()?', at an average order value of <b>'+money(V.aov)+'</b>':V.bt===2?', selling <b>'+esc(lab('offer').toLowerCase())+'</b>':'')+', and for the gap found in your competitor review.</p>';
 h+=call('<b>Market note:</b> '+esc(mkt().note));
 var fl=flagText();if(fl)h+=call('<b>Ad policy note:</b> '+esc(fl),true);
 h+='<div class="g3">'+pk.per.map(function(p,i){return '<div class="dcard"><span class="tag">Group '+(i+1)+(i===0?': test first':'')+'</span> <span class="tag i">Inferred</span><h4 style="margin-top:8px">'+esc(p[0])+'</h4><p>'+esc(p[1])+'</p></div>'}).join('')+'</div>';
 h+='<h3>How to reach each group, by funnel stage</h3>'+tbl(['Group','Top of funnel: get attention','Middle of funnel: build trust','Bottom of funnel: convert'],pk.per.map(function(p){var s=stageRow(p);return ['<b>'+esc(p[0])+'</b>',lis(s[0]),lis(s[1]),lis(s[2])]}));
 h+='<h3>Ad angles to test first</h3>'+tbl(['Angle','What it looks like','Reaches'],pk.ang.map(function(a,i){return ['<b>'+esc(a[0])+'</b>',esc(a[1]),esc(pk.per[i%3][0])]}));
 var nm=catName();
 h+='<h3>How to find them in ads</h3>'+lis(['<b>Meta:</b> start with broad targeting in '+esc(mktName())+' and let the creative do the finding. Each hook above calls out one group. Test a few interest ideas for '+esc(nm)+' inside Ads Manager, and build custom audiences from video viewers, site visitors and past customers or leads.','<b>Google:</b> '+(isD2C()?'search for people already looking to buy: "buy '+esc(nm)+' online", "'+esc(nm)+' reviews", "best '+esc(nm)+' brand", plus YouTube for demand.':'search intent such as "'+esc(nm)+' near me", "'+esc(nm)+' cost" and "best '+esc(nm)+'", plus YouTube for demand.')].concat(isD2C()?[]:['<b>Lead form questions:</b> ask 3 or 4: what they need, their timeline, their budget range, and the best time to call. This keeps cost per lead honest.']));
 h+=sample('Sample: groups and hooks come from category templates. The live version writes them from your website, your market, your competitors and your offer. Marked "Inferred" until confirmed with your ads data, calls or past orders.');
 return h}

/* ---------- content pillars (content-builder method) ---------- */
function weekAssets(){var v=V.creatives!=null&&isRan()?V.creatives:null;if(v!=null)return [0,0.25,2,6,10][v];return [0.5,1,2,4][V.cres==null?1:V.cres]}
function volume(){
 var monthly=spendAt(0),cpr,cprTxt;
 if(isD2C()){var mid=(RLO()[2]+RHI()[2])/2;cpr=V.aov/mid;cprTxt='AOV '+money(V.aov)+' ÷ planning ROAS '+mid.toFixed(1)+'x = '+mS(cpr)+' per order'}
 else{var r=cplRange();cpr=(r[0]+r[1])/2;cprTxt='mid cost per lead '+mS(cpr)}
 var weekly=monthly/4.3,test=weekly*0.2,raw=test/(cpr*2.5),cap=weekAssets(),n=Math.min(raw,cap);
 return {monthly:monthly,weekly:weekly,test:test,cpr:cpr,cprTxt:cprTxt,raw:raw,cap:cap,n:n}}
function pPillars(){
 var pk=PACK(),v=volume(),h='<h2>Content pillars</h2><p class="lede">Four themes to repeat across ads and your page, and a Meta creative plan sized to your budget.</p>';
 h+=tbl(['Pillar','What it covers'],pk.pil.map(function(p){return ['<b>'+esc(p[0])+'</b>',esc(p[1])]}));
 if(L.comps.length)h+='<h3>Ideas drawn from your competitors</h3>'+lis(L.comps.map(function(c){return '<b>Against '+esc(c)+':</b> make content about '+esc(pk.gap)+', as a short video and a carousel.'}));
 h+='<h3>How this fits Meta’s current direction</h3>'+lis(['“Andromeda 2.0” is an industry nickname for the next-generation retrieval system Meta described on 28 October 2026 (checked as of December 2026).','Meta picks which ads are considered for each person, so genuinely different themes, messages and visuals give it more to match.','Ads that look or feel alike are treated as variations of one creative. A new colour or headline is not a new concept.','Meta publishes no required number of ads or weekly quota. The volumes below are planning estimates.']);
 var c=v.cap,pace=isRan()?lab('creatives'):lab('cres'),fm=isRan()?lab('ctypes'):'To be decided';
 var ok=c>=v.n&&v.n>0,fmOk=isRan()?V.ctypes===3:false;
 h+='<h3>Your creative refresh check</h3>'+tbl(['Area','Your answer','Planning level','Read'],[
  ['Pace',esc(pace),(v.n<1?'1 new concept every two weeks':Math.floor(v.n)+' new concept'+(Math.floor(v.n)>1?'s':'')+' a week'),isRan()?(weekAssets()>=Math.max(v.n,0.5)?'On pace for your budget':'Below the pace your budget supports'):'Set a production rhythm before launch'],
  ['Formats',esc(fm),'A mix of reels, images and carousels',isRan()?(fmOk?'Good variety':'Add formats so Meta has more to match'):'Plan a mix from the start']]);
 h+='<h3>Weekly volume, with the arithmetic</h3>'+lis(['Weekly spend = '+mS(v.monthly)+' ÷ 4.3 = <b>'+mS(v.weekly)+'</b>','Test budget = 20% of weekly spend = <b>'+mS(v.test)+'</b>','Spend to judge one concept = '+v.cprTxt+' × 2.5 = <b>'+mS(v.cpr*2.5)+'</b>','New concepts per week = '+mS(v.test)+' ÷ '+mS(v.cpr*2.5)+' = <b>'+v.raw.toFixed(1)+'</b>','Capped at your production capacity ('+(c<1?'about 1 every '+Math.round(1/c)+' weeks':c+' a week')+') = <b>'+(v.n<1?'1 concept every two weeks':Math.floor(v.n)+' a week')+'</b>']);
 var t=Math.max(v.n,0.5),tof=Math.round(t*0.5*10)/10,mof=Math.round(t*0.3*10)/10,bof=Math.round(t*0.2*10)/10;
 h+=call('Starting split of new concepts: 50% top of funnel ('+tof+'), 30% middle ('+mof+'), 20% bottom ('+bof+') per week. Change it when your data points elsewhere.');
 h+='<h3>Concepts to produce first</h3>'+tbl(['#','Concept','Group','Stage','Format','Effort'],pk.ang.map(function(a,i){var st=['Top','Top','Middle','Bottom'][i],f=['Reel','Reel','Carousel','Single image or reel'][i];return [i+1,'<b>'+esc(a[0])+'</b><br><span class="mini">'+esc(a[1])+'</span>',esc(pk.per[i%3][0]),st,f,['Medium','Low','Medium','Low'][i]]}));
 h+='<h3>4-week production calendar</h3>'+tbl(['Week','Produce','Review'],[['Week 1','Concepts 1 and 2, '+(isD2C()?'each with 2 hooks, 2 primary texts and 2 headlines':'each with 2 hooks and 2 headlines'),'Check hook rate and CTR after 3 days'],['Week 2','Concept 3 and variations of the best early signal','Pause clear losers. Keep spend steady.'],['Week 3','Concept 4 and a new top-of-funnel concept','Compare angles by '+(isD2C()?'cost per order':'cost per lead')],['Week 4','Variations of the winner only','Plan next month from the winners']]);
 h+='<h3>Rules for keep, iterate, stop</h3>'+lis(['<b>Keep:</b> cost per '+(isD2C()?'order':'lead')+' is under your target after enough spend to judge it (about 2.5 times the target cost).','<b>Iterate:</b> good hook rate and CTR but weak conversion. Change the page or offer before the ad.','<b>Stop:</b> above target after enough spend, or CTR falls for 5 to 7 days (fatigue).']);
 h+=sample('Sample: concept names come from category templates. The live version writes concepts, scripts and copy for each group using your website and competitor review.');
 return h}

/* ---------- funnels (service and coaches) ---------- */
function funnelKey(){var l=lab('funnel');return /Meta lead/.test(l)?0:/Website/.test(l)?1:/WhatsApp/.test(l)?2:/VSL/.test(l)?3:/Webinar/.test(l)?4:-1}
var FUN=[
 ['Meta lead form',[['Ad','Reel or static that makes one promise','Hook rate, CTR'],['Instant form','3 to 4 qualifying questions, higher-intent setting','Cost per lead, lead quality'],['First contact','WhatsApp or call within 1 hour','Contact rate'],['Booking','Calendar link or call slot','Booking rate'],['Reminder','WhatsApp reminder the day before and 2 hours before','Show-up rate'],['Sales call or visit','A clear next step and price','Close rate']]],
 ['Website lead form',[['Ad','Promise that matches the page','CTR, landing page view rate'],['Landing page','One offer, one call to action, proof above the fold','Page conversion rate'],['Form and calendar','Short form, then booking on the next screen','Form completion'],['Thank-you page','What happens next, with a short video','Booking rate'],['Confirmation','WhatsApp and email within 5 minutes','Show-up rate'],['Sales call or visit','Clear next step and price','Close rate']]],
 ['WhatsApp lead',[['Ad','Click-to-WhatsApp with one clear question','Cost per conversation'],['Auto-reply','Greeting and 2 qualifying questions','Reply rate'],['Qualified chat','A person takes over within minutes','Qualified rate'],['Booking','Calendar link sent in chat','Booking rate'],['Reminder','Reminder messages','Show-up rate'],['Close','Clear next step and price','Close rate']]],
 ['VSL (video sales letter)',[['Ad','Reel that sells the problem and the video','Hook rate, CTR'],['VSL page','5 to 12 minute video with one call to action','Video watch rate'],['Application form','Short form that screens fit','Application rate'],['Booking','Calendar after the form','Booking rate'],['Reminder','Reminder with a short prep video','Show-up rate'],['Sales call','Fit check and offer','Close rate']]],
 ['Webinar or masterclass',[['Ad','Promise of one useful outcome','Cost per registration'],['Registration page','Topic, time and speaker','Registration rate'],['Reminders','Email and WhatsApp before the session','Attendance rate'],['Session','Teach, then make a clear offer','Offer click rate'],['Replay and follow-up','Replay with a deadline that is real','Booking rate'],['Call or checkout','Book a call or buy','Close rate']]]
];
function pFunnels(){
 var k=funnelKey(),rec=k<0,kk=rec?(V.bt===1?2:1):k,f=FUN[kk],h='<h2>Funnels</h2><p class="lede">'+(rec?'You were not sure which funnel to use, so we recommend <b>'+esc(f[0])+'</b> for '+esc(catName())+'.':isRan()?'You use <b>'+esc(f[0])+'</b> today. Here is the funnel with the numbers to watch at each step.':'You plan to use <b>'+esc(f[0])+'</b>. Here is how to build it.')+'</p>';
 h+=tbl(['Step','What happens','Metric to watch'],f[1].map(function(r,i){return ['<b>'+(i+1)+'. '+r[0]+'</b>',r[1],r[2]]}));
 if(isRan()){var c=V.challenge,msg=[ 'High cost per lead with low quality usually means the form or offer attracts the wrong people. Add 3 to 4 qualifying questions, and state price or a minimum commitment in the ad.','No leads usually means the ad or offer is not getting attention. Test three new concepts, check tracking is firing, and confirm the page loads fast on mobile.','Leads that do not become clients usually point to slow follow-up or no qualification. Reply within an hour and score leads before booking calls.'][c];
  if(msg)h+=call('<b>For your biggest problem:</b> '+msg)}
 h+='<h3>Qualifying questions to add</h3>'+lis(['What do you need help with right now?','When do you want to start?','What is your budget range?','Best time to reach you?']);
 var q=qualified()?'':'With a smaller budget, run one funnel well before testing a second.';
 h+='<h3>Second route to test later</h3><p>'+esc(q||'Once the first funnel is steady, test one other route, for example '+(kk===2?'a website lead form':kk===1?'a click-to-WhatsApp ad':'a VSL page')+', against it for 4 weeks.')+'</p>';
 return h}

/* ---------- website CRO (D2C, ecom-website-cro checklist) ---------- */
function pCro(){
 var rn=isRan(),h='<h2>Website CRO</h2><p class="lede">'+(rn?'A conversion checklist for your store, starting where you lose people.':'Get your website ready before you spend. Start with these checks.')+'</p>';
 var w=V.web||{};
 if(rn){var has=w.bounce||w.atc||w.dur||w.cr;
  h+='<h3>Your numbers</h3>'+(has?tbl(['Bounce rate','Add-to-cart rate','Avg session duration','Conversion rate'],[[w.bounce?esc(w.bounce)+'%':'Not shared',w.atc?esc(w.atc)+'%':'Not shared',w.dur?esc(w.dur)+' sec':'Not shared',w.cr?esc(w.cr)+'%':'Not shared']]):call('You did not share these numbers. Set up GA4 reports for each one first. Without them, fixes are guesses.',true));
  h+=call('<b>Optimising regularly:</b> '+esc(lab('webopt'))+'. <b>Biggest drop:</b> '+esc(lab('webdrop'))+'.')}
 var FOC=rn?[['Landing page','Home page'],['Product page'],['Cart page','Product page'],['Checkout page','Cart page'],['Checkout page','Prepaid vs COD'],['Product page','Home page']][V.webdrop==null?5:V.webdrop]:(V.wres===0?['Landing page','Home page']:['Landing page','Product page']);
 h+='<h3>Where to start</h3><p>Start with the <b>'+FOC.join(' and ')+'</b> checks below, then work outward.</p>';
 FOC.concat(['General']).forEach(function(pg){var it=CRO[pg];if(!it)return;h+='<h3>'+esc(pg)+(pg==='General'?' (quick wins)':'')+'</h3>'+tbl(['ID','Check','Impact','Effort'],it.slice(0,pg==='General'?5:8).map(function(r){return [r[0],esc(r[1]),r[2]+' of 3',r[3]+' of 3']}))});
 h+='<h3>The six goals this work moves</h3>'+tbl(['Goal','Usual levers'],[['Conversion rate','Checkout friction, trust, payment options, delivery and returns clarity'],['Add-to-cart rate','Product page above the fold, price, variants, CTA, reviews'],['Engagement rate','Home and category clarity, search, filters, media'],['Average session duration','Related products, content, navigation'],['Bounce rate','Speed, ad-to-page match, first screen, pop-ups'],['Average order value','Bundles, quantity breaks, free-shipping threshold, cross-sell']]);
 h+=call('Measure each change before and after. We do not promise a specific uplift.');
 h+=sample('Sample: this tab shows the highest-priority checks from Emveto’s 319-point checklist. The live version audits your pages against it.');
 return h}

/* ---------- retention ---------- */
function pRet(){
 var h='<h2>Retention marketing</h2>';
 if(isD2C()){
  var rows=[['Browse abandonment','Viewed a product, no cart','WhatsApp + email','1 to 2 hours, then day 2'],['Abandoned cart','Added to cart, no checkout','WhatsApp + email','1 hour, 24 hours, 3 days'],['Abandoned checkout','Started checkout, no order','WhatsApp + email','30 minutes, 12 hours, 2 days'],['Order confirmation','Order placed','WhatsApp (utility)','Instant'],['COD confirmation','COD order placed','WhatsApp (utility)','Within 10 minutes, reminder at 6 hours'],['Review request','Order delivered','WhatsApp + email','Day 5 to 7 after delivery']];
  if(PACK().rep)rows.push(['Replenishment reminder','Product is about to run out','WhatsApp','Day 25 to 35, set by how long one pack lasts']);
  h+='<p class="lede">Retention is the cheapest growth you are not using yet. These flows recover lost sales, confirm orders and bring buyers back.</p>'+tbl(['Flow','Trigger','Channel','Timing'],rows);
  h+='<h3>Sample message (cart recovery)</h3>'+call('Hi {name}, you left {product} in your cart. It is still available. Complete your order here: {link}. Reply here if you have a question.');
  h+='<h3>Rules</h3>'+lis(['Stop every flow the moment the person buys.','Do not lead every message with a discount. Try reminders, usage tips and proof first to protect margin.','Cap total messages per person across channels each week.','Use true urgency only.'])}
 else{
  var fk=funnelKey();var fn=fk<0?'your funnel':FUN[fk][0];
  h+='<p class="lede">For a '+esc(TYPEWORD())+' like yours, retention means nurturing each lead at the right stage until they decide. Built for '+esc(fn)+'.</p>';
  var r=[['New lead','Just submitted or messaged','WhatsApp, instantly, then a call within 1 hour','Reply speed'],['Not yet reached','No reply after 24 hours','Two WhatsApp nudges and one email over 3 days','Contact rate'],['Qualified, not booked','Answered, no booking','A short story from a past client and the booking link','Booking rate'],['Booked','Has a slot','Reminders the day before and 2 hours before, plus what to bring','Show-up rate'],['No-show','Missed the call or visit','Message within 15 minutes with a new slot','Reschedule rate'],['Spoke, not closed','Call done, no decision','Answers to the top objections on day 1, 3 and 7','Close rate'],['Client','Became a client','Thank-you, an onboarding message and a referral ask at day 30','Referral rate']];
  h+=tbl(['Stage','Entry rule','Follow-up','Metric'],r);
  var cr=isRan()?lab('crm'):lab('crm');
  h+='<h3>Your set-up</h3>'+lis([isRan()?'<b>CRM:</b> '+esc(cr)+'. '+(V.crm===0?'Keep stages and owners clean.':'Move every lead into one pipeline with these stages and an owner.'):'<b>CRM:</b> '+esc(cr)+'. Start with a simple pipeline using the stages above.',isRan()?'<b>Qualification:</b> '+esc(lab('qualify'))+'. Score each lead against your qualifying questions before booking.':'<b>Qualification:</b> add 3 to 4 questions to your form and score each lead.','Reply to every new lead within an hour during working hours.'])}
 h+='<h3>Consent and channel rules</h3>'+lis(['<b>WhatsApp:</b> business-initiated messages need opt-in and an approved template, and are billed by category and country.',IN()?'<b>SMS in India:</b> needs DLT registration and an opt-out. India’s data protection consent duties start in May 2027, so keep consent records from now.':'<b>Elsewhere:</b> check local law for your market, such as GDPR and PECR, or TCPA and CAN-SPAM.','Never message bought or scraped lists.']);
 h+=sample('Sample: the live version writes the full message copy for each flow, in your language, and a tool stack and monthly cost estimate.');
 return h}

/* ---------- growth vision ---------- */
function RLO(){return isRan()?[1.5,1.8,2.2,2.5,2.8,3.0]:[0.8,1.2,1.6,2.0,2.3,2.5]}
function RHI(){return isRan()?[2.0,2.4,2.8,3.2,3.5,3.8]:[1.4,1.8,2.2,2.6,3.0,3.2]}
function LF(){return isRan()?[0.8,1,1,1,1,1]:[0.5,0.75,1,1,1,1]}
var MONTHS=['Month 1','Month 2','Month 3','Month 4','Month 5','Month 6'];
function chalAction(){if(!isRan())return 'Write down your target cost per '+(isD2C()?'order':'lead')+' before launch.';return isD2C()?['Run a one-week diagnosis of the ROAS drop: compare creative, audience, offer and tracking changes day by day.','Check frequency and audience overlap, then replace the weakest creatives to bring CAC under your cap.','Set up a creative refresh calendar so no ad runs past its fatigue point.','Use a budget ladder: raise spend about 20% every 3 to 4 days only while CAC stays under your cap.','Audit the landing page and checkout. Compare add-to-cart, checkout and purchase rates by device.'][V.challenge]:['Add qualifying questions to the form and reply to leads within an hour.','Check tracking is firing, then test three new concepts and a new offer.','Score leads before booking calls and fix follow-up speed.'][V.challenge]}
function roadmap(){
 var p=path(),pk=PACK(),ang=pk.ang.map(function(a){return a[0]}).join(', '),cad=['3 to 4','5 to 6','8 to 10','10 to 12','3 to 4'][V.budget==null?0:V.budget];
 var pl=function(a){return a};
 if(p==='d2c-ran')return [['Fix the foundation',[V.tracking>0?'Set up and verify Pixel and Conversions API with deduplication. Match ad-platform orders to store orders within about 10%.':'Audit your Pixel and Conversions API once and note the match rate as your baseline.',V.breakeven>0?'Work out break-even ROAS and a daily CAC cap from order value, margin and shipping.':'Turn your break-even ROAS into a daily CAC cap and review it every morning.','Rebuild the account into one scaling and one testing campaign.',chalAction()]],
  ['Build the creative system',['Launch '+cad+' new creatives a week across different concepts ('+esc(ang)+').','Tag every creative by angle and hook.','Retire any ad whose CTR falls for 5 to 7 days.',V.creatives<3?'Move to a steady weekly rhythm.':'Keep the rhythm and add hook variations on the winners.']],
  ['Find and scale winners',['Scale winners with budget steps of about 20% every 3 to 4 days.','Add three-tier retargeting at 10 to 20% of budget.','Pause anything above your CAC cap after enough spend.','Review winners and losers by angle at month end.']],
  ['Lift conversion on the site',['Work through the website checklist starting at '+esc(lab('webdrop').toLowerCase())+'.','Test bundles and a free-shipping threshold to raise order value.','Fix checkout drop-offs found in the funnel report.','Re-test the best two hooks on the improved page.']],
  ['Add the second engine',[(V.channels===1||V.channels===2||V.channels===3)?'Expand Google: brand search plus Performance Max fed by winning creatives.':'Start Google: brand search plus Shopping or Performance Max, once tracking is clean.','Test one creator or UGC partnership with a clear brief.',V.repeat>0?'Report first-time and repeat customers weekly.':'Keep first-time vs repeat reporting weekly and set a repeat-rate target.','Check new channels do not push blended CAC above your cap.']],
  ['Retention and six-month review',[V.channels===3?'Improve existing WhatsApp and email flows using cohort data.':'Launch WhatsApp and email flows: cart, checkout, COD confirmation, review and win-back.','Review six months of cohorts: new vs repeat revenue and CAC.','Decide the next six months: channels, budget and creative themes.','Present results and reset targets.']]];
 if(p==='d2c-new')return [['Get launch-ready',[V.wres<2?'Build or fix the store: clear offer, reviews, one call to action, fast mobile load.':'Run the website checklist and fix the top 5 items.','Install Pixel and Conversions API and test a purchase end to end.','Work out break-even ROAS and a CAC cap from order value ('+money(V.aov)+') and margin.','Produce the first batch of creatives ('+esc(ang)+').']],
  ['Launch and learn',['Launch one testing campaign with a small budget.','Test 3 to 4 concepts and watch hook rate, CTR and cost per order.','Review daily. Change one thing at a time.','Keep tracking clean.']],
  ['Find the first winners',['Keep concepts under your CAC cap and retire the rest.','Add variations of the best concept only.','Add retargeting at 10 to 20% of budget.','Fix the page where people drop off.']],
  ['Scale carefully',['Raise budget about 20% every 3 to 4 days while CAC holds.','Add the next 2 concepts a week.','Add a scaling campaign with proven creatives.','Review stock and delivery before scaling spend.']],
  ['Add the second engine',['Start Google brand search and Shopping or Performance Max.','Test a creator or UGC partnership.','Start the first retention flows: cart, checkout and order confirmation.','Test bundles to raise order value.']],
  ['Retention and review',['Launch the full set of flows: browse, cart, checkout, COD, review'+(PACK().rep?', replenishment':'')+'.','Review six months of data against your goal.','Plan the next six months.','Present results and reset targets.']]];
 if(p==='svc-ran'||p==='coach-ran')return [['Fix tracking and lead quality',[V.tracking>0?'Set up Pixel and Conversions API so leads and sales are tracked, not just form fills.':'Audit tracking once and note your lead-to-sale match rate.','Add 3 to 4 qualifying questions to the form.','Move every lead into one pipeline with stages and an owner.',chalAction()]],
  ['Rebuild the creative system',['Launch '+cad+' new creatives a week across different concepts ('+esc(ang)+').','Mix reels, images and carousels.','Retire any ad whose CTR falls for 5 to 7 days.','Track cost per qualified lead, not just cost per lead.']],
  ['Scale winners',['Scale winners with budget steps of about 20% every 3 to 4 days.','Add retargeting for people who viewed but did not enquire.','Pause concepts above your target cost per qualified lead.','Review by angle at month end.']],
  ['Add a second funnel route',['Test one other route against your current one.','Keep the better route and retire the weaker one.','Add Google search for people already looking.','Keep follow-up under one hour.']],
  ['Lift your close rate',['Script the first call and the follow-up.','Send proof and answers to top objections after the call.','Review no-shows and add reminders.','Train anyone who takes calls.']],
  ['Review and plan',['Review six months: cost per qualified lead, cost per client and close rate.','Decide the next six months.','Build a referral step into the client journey.','Present results and reset targets.']]];
 return [['Set up the foundation',[V.wres<2?'Build a landing page with one offer, proof and one call to action.':'Check your page: offer, proof, one call to action, fast on mobile.','Set up the lead path: '+esc((lab('funnel')||'form').toLowerCase())+' with qualifying questions.','Set up a simple CRM pipeline with stages and an owner.','Install Pixel and Conversions API and test a lead end to end.']],
  ['Launch and learn',['Produce the first batch of creatives ('+esc(ang)+').','Launch one testing campaign with a small budget.','Watch cost per lead and lead quality.','Reply to every lead within an hour.']],
  ['Find winners and fix lead quality',['Keep concepts under your target cost per qualified lead.','Add form questions if lead quality is low.','Add variations of the best concept only.','Add retargeting.']],
  ['Scale carefully',['Raise budget about 20% every 3 to 4 days while cost holds.','Add the next 2 concepts a week.','Add Google search for people already looking.','Check you can serve the extra leads.']],
  ['Build the follow-up system',['Add stage-based follow-up messages.','Add reminders and no-show recovery.','Script the first call.','Collect proof from early clients with consent.']],
  ['Review and plan',['Review six months against your goal.','Test a second funnel route.','Plan the next six months.','Present results and reset targets.']]];
}
function wk30(){var p=path();if(isD2C()&&isRan())return [['Week 1','Measurement','Verify tracking, set break-even ROAS and CAC cap, audit the account.'],['Week 2','Structure','Rebuild into one scaling and one testing campaign. Brief the first creatives.'],['Week 3','Launch tests','Launch the first concepts. Check CTR and CPA daily.'],['Week 4','Review','Keep winners, retire losers, plan Month 2 creatives.']];
 if(isD2C())return [['Week 1','Site and tracking','Fix the store, install tracking, set the CAC cap.'],['Week 2','Creative','Produce and approve the first batch of concepts.'],['Week 3','Launch','Launch a small testing campaign. Watch daily.'],['Week 4','Review','Keep what works and plan Month 2.']];
 if(isRan())return [['Week 1','Tracking and form','Fix tracking, add qualifying questions, set up the pipeline.'],['Week 2','Creative','Brief and produce new concepts across formats.'],['Week 3','Launch tests','Launch concepts. Reply to leads within an hour.'],['Week 4','Review','Cost per qualified lead, keep winners, plan Month 2.']];
 return [['Week 1','Page and pipeline','Build the page, lead path and CRM stages.'],['Week 2','Creative and tracking','Produce the first concepts and test tracking.'],['Week 3','Launch','Launch a small testing campaign.'],['Week 4','Review','Review lead quality and plan Month 2.']]}
function projRows(){
 var rows=[],mo=0;
 for(var m=0;m<6;m++){var s=spendAt(m);
  if(isD2C()){var lo=s*RLO()[m],hi=s*RHI()[m];rows.push([MONTHS[m],money(s),RLO()[m].toFixed(1)+'x to '+RHI()[m].toFixed(1)+'x',money(lo)+' to '+money(hi),Math.round(lo/V.aov)+' to '+Math.round(hi/V.aov)])}
  else{var r=cplRange(),pk=PACK(),lf=LF()[m],lLo=s/r[1]*lf,lHi=s/r[0]*lf,cLo=lLo*pk.conv[0]/100,cHi=lHi*pk.conv[1]/100;rows.push([MONTHS[m],money(s),Math.round(lLo)+' to '+Math.round(lHi),(cLo<1?'under 1':cLo.toFixed(0))+' to '+Math.max(1,Math.round(cHi))])}}
 return rows}
function targetNote(){
 if(isD2C()){
  if(!isRan())return '';
  var base=(IN()?[100000,350000,1000000,3200000,7500000]:[2000,6500,20000,65000,150000])[V.revenue==null?1:V.revenue],mult=[2,3,5,0][V.target==null?0:V.target];
  var m6=spendAt(5),lo=m6*RLO()[5],hi=m6*RHI()[5];
  if(!mult)return 'Your target is to be profitable on ads. The plan holds spend back until tracking is clean and CAC sits under your cap, so profit comes before growth.';
  return 'Your target is '+mult+'x your current revenue of about '+money(base)+', which is about '+money(base*mult)+' a month. Month 6 in this plan reaches '+money(lo)+' to '+money(hi)+' in ad-driven revenue. '+(hi>=base*mult?'That is within reach if tracking, creative and the site all improve.':'That is a stretch at this budget. Raising budget or order value would close the gap.')}
 var pk=PACK(),r=cplRange(),mid=(r[0]+r[1])/2,cm=(pk.conv[0]+pk.conv[1])/2,tgt=isRan()?[3,10,28,50][V.target==null?1:V.target]:[3,10,20,5][V.goal==null?1:V.goal];
 var need=tgt/(cm/100)*mid;
 return 'To win about '+tgt+' new clients a month, the model suggests around '+money(need)+' a month in ads at mid cost per lead ('+mS(mid)+') and a lead-to-client rate of about '+cm.toFixed(1)+'%. Replace these with your real numbers on the strategy call.'}
function pGrowth(){
 var mo=roadmap(),rows=projRows(),k='<h2>Growth vision</h2>';
 var kp=isD2C()?[[money(spendAt(0)),'Month 1 ad budget'],[money(spendAt(5)),'Month 6 budget, if targets hold'],[money(V.aov),'Average order value'],[money(volume().cpr),'Target cost per order (planning)']]:[[money(spendAt(0)),'Month 1 ad budget'],[money(spendAt(5)),'Month 6 budget, if targets hold'],[mS(cplRange()[0])+' to '+mS(cplRange()[1]),'Planning cost per lead'],[PACK().conv[0]+'% to '+PACK().conv[1]+'%','Planning lead-to-client rate']];
 k+='<div class="kpis">'+kp.map(function(x){return '<div class="kpi"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>';
 var tn=targetNote();if(tn)k+=call('<b>Against your target:</b> '+esc(tn));
 k+='<h3>Campaign structure</h3>'+(isD2C()?tbl(['Campaign','Share of budget','Job'],qualified()?[['Scaling (broad, proven creatives)','70%','Spend where results are proven'],['Creative testing','20%','Find new winning concepts'],['Retargeting','10%','Bring back viewers, cart and checkout abandoners']]:[['Creative testing','60%','Find the first winning concepts'],['Retargeting','30%','Bring back viewers, cart and checkout abandoners'],['Reserve','10%','Hold until orders arrive at a steady weekly rhythm']]):tbl(['Campaign','Share of budget','Job'],[['Lead generation (broad, proven creatives)','70%','Generate leads at your target cost'],['Creative testing','20%','Find new winning concepts'],['Retargeting','10%','Bring back viewers and past enquirers']]));
 k+='<h3>Next 30 days</h3>'+tbl(['Week','Focus','What happens'],wk30());
 k+='<h3>6-month roadmap</h3><div class="g2">'+mo.map(function(x,i){return '<div class="dcard"><span class="tag">'+MONTHS[i]+'</span><h4 style="margin-top:8px">'+x[0]+'</h4><ul class="notes" style="margin:6px 0 0">'+x[1].map(function(a){return '<li>'+a+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>';
 k+='<h3>Budget and planning range</h3>'+(isD2C()?tbl(['Month','Ad budget','Planning ROAS','Planning revenue','Planning orders'],rows):tbl(['Month','Ad budget','Planning leads','Planning clients'],rows));
 k+=call('These are planning estimates, not guarantees. Budget only rises when tracking is clean and cost stays under your cap. '+(isD2C()?'':'Cost per lead and lead-to-client rates are category assumptions for '+esc(mktName())+'. ')+'Actual results depend on your '+(isD2C()?'product, price, offer and website.':'offer, follow-up speed and sales process.'),true);
 k+='<div style="max-width:520px;margin-top:20px"><button class="btn" id="bookx">Book a strategy meeting with an expert</button><p class="small" style="margin-top:8px">See Emveto’s commercials first on the next page, then book your call.</p></div>';
 return k}

/* ---------- commercials ---------- */
function pComm(){
 var q=qualified(),h='<h2>Commercials</h2><p class="lede">If you would like Emveto to run this plan with you, here is how the work and fees are structured. Look through the commercials, then book your strategy call at the end.</p>';
 h+='<div class="xo" id="xo"><div class="xo-l"><span class="xo-tag">Limited time offer</span><div class="xo-big">1 MONTH FREE</div><p>Commit for 2 months and get the third month free. Confirm before the timer ends: we bill the retainer for 2 months and the third month is on us.</p></div><div class="xo-r"><div class="xo-lab">Offer ends in</div><div class="xo-clock">'+['Hours','Mins','Secs'].map(function(u){return '<div class="xo-u"><b>--</b><span>'+u+'</span></div>'}).join('')+'</div><div class="xo-end" id="xoend"></div></div></div>';
 if(IN()){
  h+='<h3>Performance marketing: ₹0 to 3 lakh ad budget</h3><div class="pg">'+[['Package 1','₹25,000','Meta and Google Ads management, reporting, campaign execution and optimisation, dedicated POC and supervisor. Creatives are not included.',25000],['Package 2','₹40,000','Everything in Package 1, plus unlimited creatives.',40000],['Package 3','₹50,000','Everything in Package 1, plus unlimited creatives, retention marketing and unlimited website management.',50000]].map(function(p){return '<div class="pbox"><span class="bt">'+p[0]+'</span><span class="bp">'+p[1]+'<small>/mo</small></span><span class="bd">'+p[2]+'</span><span class="of">Pay for 2 months: '+inr(p[3]*2)+' for 3 months of work</span></div>'}).join('')+'</div>';
  h+='<p class="small">The offer applies to the monthly retainer only. Ad spend is paid to Meta and Google; WhatsApp tool and message charges are separate. GST extra.</p>'+sample('Sample: package prices follow the SAMVAD deck. Confirm the final prices before launch.');
  h+='<h3>Higher ad budget slabs</h3><div class="pg">'+[['₹3 to 7 lakh','₹60,000'],['₹7 to 10 lakh','₹78,000'],['₹10 to 15 lakh','₹95,000'],['₹15 to 25 lakh','₹1,20,000']].map(function(p){return '<div class="pbox"><span class="bt">'+p[0]+'</span><span class="bp">'+p[1]+'<small>/mo</small></span><span class="bd">All base services, creatives, retention marketing and website management.</span></div>'}).join('')+'</div>';
 }else{
  h+='<h3>Performance marketing by monthly ad budget</h3><div class="pg">'+[['$0 to 6,000','$599','Includes everything in the ₹50k package.',599],['$6,000 to 15,000','$899','Everything above, scaled to your budget.',899],['$15,000 to 30,000','$1,499','Everything above, scaled to your budget.',1499],['$30,000 to 50,000','$2,499','Everything above, scaled to your budget.',2499],['$50,000 to 100,000','$4,999','Everything above, scaled to your budget.',4999],['$100,000+','Custom','Scoped individually.',0]].map(function(p){return '<div class="pbox"><span class="bt">'+p[0]+'</span><span class="bp">'+p[1]+(p[3]?'<small>/mo</small>':'')+'</span><span class="bd">'+p[2]+'</span>'+(p[3]?'<span class="of">Pay for 2 months: $'+(p[3]*2).toLocaleString('en-US')+' for 3 months of work</span>':'')+'</div>'}).join('')+'</div>';
  h+='<h3>Other services</h3>'+tbl(['Service','From'],[['Shopify development','$999'],['Social media management','$499 and $649 a month']]);
  h+='<p class="small">The offer applies to the monthly retainer only. Ad spend is paid to Meta and Google; tool and message charges are separate. Taxes extra.</p>'+sample('Sample: international prices follow the Portfolio International deck. Confirm the offer terms for international clients before launch.');
 }
 h+='<h3>Next steps</h3>'+tbl(['Step','What happens'],[['1','Book a strategy call with an expert to go through this plan with your real numbers.'],['2','If you decide to go ahead, we send an agreement.'],['3','Once it is signed, we raise an invoice.'],['4','Once the invoice is cleared, we add our team and run an onboarding meeting.'],['5','Within 3 days, we share the campaign plan, creative plan, website docs and retention plan, and start after you approve.']]);
 h+='<div id="cta" style="max-width:520px;margin-top:18px">'+(st.interested?ctaDone():'<button class="btn" id="int">Book a free strategy call with an expert</button>'+(q?'':'<p class="small" style="margin-top:8px">Spending under '+(IN()?'₹60k':'$1,500')+' a month? You can still talk to us.</p>'))+'</div>';
 return h}
function ctaDone(){return '<div class="call"><span class="pill-ok">Request received</span><p style="margin:8px 0 0">An expert will message you on WhatsApp at '+esc(L.phone)+' to confirm a time for your free 20-minute strategy call.</p></div>'+sample('Sample: a Calendly or Cal.com booking embed goes here.')+'<p class="small">Prototype: no message is sent.</p>'}

/* ---------- deck shell with sticky next CTA ---------- */
function panes(){var a=[['about','About Emveto',pAbout],['vs','Emveto vs another agency',pVs],['comp','Competition analysis',pComp],['focus','Focus groups and ad angles',pFocus],['pillars','Content pillars',pPillars]];
 a.push(isD2C()?['cro','Website CRO',pCro]:['funnels','Funnels',pFunnels]);
 a.push(['ret','Retention marketing',pRet],['growth','Growth vision',pGrowth],['comm','Commercials',pComm]);return a}
var PANES=[],timer=null;
function openDeck(){
 root.hidden=true;$('#bar').hidden=true;var d=$('#deckroot');d.hidden=false;PANES=panes();
 var s=score();
 d.innerHTML='<div class="hdr"><div class="hdr-in"><h1>Marketing Strategy deck by Emveto: '+esc(L.brand)+'</h1><p>A Meta-led, 6-month growth plan for '+esc(pathLabel())+', targeting '+esc(mktName())+'. '+scoreName()+': '+s+'/100. Prepared for '+esc(L.name)+'. <span class="pill-ok">Payment received (prototype)</span></p></div></div>'+
 '<div class="navs"><div class="nav" role="tablist" id="nav"></div></div><main class="wrap" id="app"></main>'+
 '<div class="foot">Prepared by Emveto for '+esc(L.brand)+'. Details were read from '+esc(V.site)+' and competitors were named by you. Projections are planning estimates, not guarantees.</div>';
 var nav=$('#nav'),app=$('#app');
 PANES.forEach(function(p,i){
  var b=document.createElement('button');b.className='tab';b.type='button';b.setAttribute('role','tab');b.id='t-'+p[0];b.textContent=(i+1)+'. '+p[1];nav.appendChild(b);
  var s2=document.createElement('section');s2.id='p-'+p[0];s2.hidden=true;s2.innerHTML=p[2]();app.appendChild(s2);
  b.onclick=function(){showPane(p[0])};
 });
 $('#nextcta').onclick=function(){var i=curPane();if(i<PANES.length-1)showPane(PANES[i+1][0])};
 var bx=$('#bookx');if(bx)bx.onclick=function(){showPane('comm')};
 var it=$('#int');if(it)it.onclick=function(){st.interested=true;ev('Lead intent','asked to book a strategy call');$('#cta').innerHTML=ctaDone()};
 showPane('about');startClock();
}
var CUR='about';
function curPane(){for(var i=0;i<PANES.length;i++)if(PANES[i][0]===CUR)return i;return 0}
function showPane(id){CUR=id;PANES.forEach(function(p){$('#p-'+p[0]).hidden=p[0]!==id;$('#t-'+p[0]).setAttribute('aria-selected',p[0]===id)});
 var i=curPane(),nb=$('#nextcta');if(i<PANES.length-1){nb.hidden=false;nb.textContent=PANES[i+1][1]+' →'}else nb.hidden=true;
 window.scrollTo(0,0);if(id==='comm')ev('CommercialsViewed');var t=$('#t-'+id);if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'center'})}
function startClock(){
 function tick(){
  var box=$('#xo');if(!box)return;var ms=st.deadline-Date.now();var u=box.querySelectorAll('.xo-u b');
  if(ms<=0){box.classList.add('over');box.querySelector('.xo-lab').textContent='Offer ended';u.forEach(function(x){x.textContent='00'});return}
  var h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000);
  [h,m,s].forEach(function(v,i){u[i].textContent=String(v).padStart(2,'0')});
  var e=$('#xoend');if(e)e.textContent='72 hours from when your strategy was generated';
 }
 tick();if(timer)clearInterval(timer);timer=setInterval(tick,1000);
}
hook();
