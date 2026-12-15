/* ---------- service, coach and consultant tabs: richer focus groups, pillars, funnels and funnel-wise retention ---------- */
var _svcFocus0=pFocus,_svcPillars0=pPillars,_svcRet0=pRet;

/* two more funnels beyond the five in the quiz */
FUN.push(
 ['Quiz funnel',[['Ad','Promise a result, such as a score or a plan','Hook rate, CTR'],['Quiz','5 to 8 short questions, one per screen','Quiz start and completion rate'],['Result page','A score or short insight with one clear next step','Result view rate'],['Contact capture','Name and WhatsApp number at or before the result','Contact capture rate'],['Instant follow-up','Result and booking link by WhatsApp and email','Reply rate'],['Booked call','A call to explain the result and the plan','Booking, show-up and close rate']]],
 ['Offer or visit pass',[['Ad','One clear offer, such as a free trial, consultation or visit','CTR, cost per click'],['Offer page','What you get, who it is for and the real slots','Page conversion rate'],['Claim form','Name, WhatsApp number and preferred slot','Claim rate'],['Confirmation','WhatsApp message with address, map and what to bring','Confirmation reply rate'],['Reminder','The day before and 2 hours before','Show-up rate'],['Visit and close','A person meets them and makes a clear offer','Close rate']]]
);

var FSETUP=[
 ['Create an instant form with the higher-intent setting and 3 to 4 qualifying questions: what they need, when, budget range.','Add a thank-you screen that says what happens next and gives your WhatsApp number.','Send every lead to your CRM or a shared sheet within seconds.','Write the first WhatsApp message and a short call script. Reply within an hour.','Send qualified leads and booked calls back to Meta (Conversions API or your CRM integration) so it learns what a good lead looks like.'],
 ['Build one page for one offer: the promise, proof, price or price range, and a short form.','Put the form and a calendar on the same page or the next screen.','Install the Meta Pixel and Conversions API. Fire Lead on form submit and Schedule on booking.','Add a thank-you page with a short video on what happens next.','Send a WhatsApp and email confirmation within 5 minutes.'],
 ['Set up WhatsApp Business with a greeting, quick replies and an away message.','Make a click-to-WhatsApp ad with one question as the pre-filled message.','Write two qualifying questions and a booking link.','Decide who answers and when. Aim to reply within minutes.','Label each chat by source in your CRM or in WhatsApp labels.'],
 ['Write the video: the problem, what changes, how you work, proof and one call to action. 5 to 12 minutes.','Host it on a page with no menu and the application form below the video.','Fire a custom event when someone watches half the video, Lead on application and Schedule on booking.','Add 4 to 6 screening questions to the application.','Prepare a short prep video for booked calls.'],
 ['Pick one topic and one outcome. Set a date at least 3 days away.','Build a registration page with automatic reminders by email and WhatsApp at 24 hours, 1 hour and at start.','Track registration (CompleteRegistration or Lead) and attendance (a custom event).','End the session with one offer: book a call. Send the replay with a real deadline.','Run it weekly or fortnightly so ads can run all the time.'],
 ['Write 5 to 8 questions that sort people into 3 or 4 results, one question per screen.','Make the result useful on its own: a score and two clear next steps.','Ask for the WhatsApp number at or before the result.','Fire QuizStarted and QuizCompleted as custom events, and Lead when the contact is captured.','Send the result and booking link on WhatsApp, and pass the answers to your CRM so the call starts informed.'],
 ['Decide the offer, the slots and a cap. Only offer real slots.','Build a simple page with one button to claim.','Collect name, number and preferred slot. Confirm on WhatsApp with a map pin.','Remind the day before and 2 hours before. Tell your team who is coming.','Track claimed, turned up and signed up each week.']
];

/* what to measure beyond the common funnel numbers: [metric, how to work it out] */
var FMEAS=[
 [['Lead quality rate','Leads that match your qualifying answers ÷ all leads']],
 [['Page conversion rate','Leads ÷ landing page visits'],['Form completion rate','Forms submitted ÷ forms started']],
 [['Cost per conversation','Ad spend ÷ chats started'],['Qualified chat rate','Chats that answered your questions ÷ chats started']],
 [['Video watch rate','People who watched half ÷ page visits'],['Application rate','Applications ÷ page visits']],
 [['Cost per registration','Ad spend ÷ registrations'],['Attendance rate','Attended live ÷ registered'],['Offer click rate','Clicked the offer ÷ attended']],
 [['Quiz start rate','Quiz starts ÷ ad clicks'],['Quiz completion rate','Completed ÷ started'],['Contact capture rate','Numbers left ÷ completed']],
 [['Claim rate','Passes claimed ÷ offer page visits'],['Confirmation rate','Replied to confirmation ÷ claimed']]
];

/* retention by funnel: stages before the call or visit is booked. Rows: [stage, entry rule, follow-up, metric] */
var RETF=[
 [['New lead','Submitted the instant form','WhatsApp within 5 minutes, then a call within 1 hour','Reply speed'],['Not yet reached','No reply after 24 hours','Two WhatsApp nudges and one email over 3 days','Contact rate'],['Poor fit','Answers show it is not a match','A helpful link or short guide. Do not book a call. Tag as low fit.','Lead quality rate'],['Qualified, not booked','Answered, no booking','A short client story and the booking link','Booking rate']],
 [['Form sent, not booked','Filled the form, no booking','WhatsApp and email with the booking link within 5 minutes','Booking rate'],['Visited, no form','Viewed the page, left','A reminder ad with proof and an FAQ video for 7 days','Return rate'],['Qualified, not booked','Answered, no booking','A short client story and the booking link','Booking rate']],
 [['New chat','Sent the first message from the ad','Instant auto-reply, then a person within minutes','Reply speed'],['Chat gone quiet','No reply for 24 hours','One follow-up while the chat window is open, then an approved template','Reply rate'],['Qualified chat','Answered the questions','The booking link and one client story in the chat','Booking rate']],
 [['Watched, did not apply','Watched half the video, no application','A proof ad and the application link for 7 days','Application rate'],['Applied','Submitted the application','Review within a day. If it is a fit, send the booking link on WhatsApp.','Booking rate'],['Applied, not a fit','Screened out','A polite reply and a useful resource. Do not book.','Fit rate']],
 [['Registered','Signed up for the session','Confirmation, then reminders at 24 hours, 1 hour and at start','Attendance rate'],['Missed the live session','Registered, did not attend','The replay within 2 hours with a real deadline, then two reminders','Replay view rate'],['Attended, not booked','Watched, no booking','Day 1 offer reminder, day 2 client story, day 3 last call. Use only true deadlines.','Booking rate']],
 [['Finished the quiz','Completed and left a number','The result and booking link on WhatsApp straight away','Reply rate'],['Left part-way','Started, did not finish','A reminder ad for 3 days. Message only if a number was left with consent.','Completion rate'],['Saw the result, not booked','Finished, no booking','Day 1 insight tied to their result, day 3 client story, day 7 last note','Booking rate']],
 [['Claimed the pass','Claimed a slot','Confirmation within 5 minutes with the map and what to bring','Confirmation rate'],['Did not confirm','No reply to the confirmation','A reminder and an offer to change the slot','Show-up rate'],['Visited, not signed up','Came, no decision','Thank-you the same day, answers to common questions on day 2, a clear next step on day 5','Sign-up rate']]
];
var RETTAIL=[['Booked','Has a slot','Reminders the day before and 2 hours before, plus what to bring','Show-up rate'],['No-show','Missed the call or visit','Message within 15 minutes with a new slot','Reschedule rate'],['Spoke, not closed','Call done, no decision','Answers to the top objections on day 1, 3 and 7','Close rate'],['Client','Became a client','Thank-you, an onboarding message and a referral ask at day 30','Referral rate']];

/* ---------- helpers ---------- */
function incTxt(p){
 var lo=p[0],hi=p[1],k=p[2]==='h'?'household':'personal';
 if(IN())return '₹'+lo+' to ₹'+hi+' lakh a year, '+k;
 var m=mkt().mult,f=function(v){return '$'+(Math.round(v*100000/85*m/1000)*1000).toLocaleString('en-US')};
 return 'About '+f(lo)+' to '+f(hi)+' a year, '+k+' (scaled for '+mktName()+')'}
function funnelPick(){
 var k=funnelKey(),rec=k<0,kk=rec?(V.bt===1?2:1):k,fit=FFIT[PACK().n]||FFIT['your service'];
 var alt=null,why='';for(var i=0;i<fit.length;i++)if(fit[i][0]!==kk){alt=fit[i][0];why=fit[i][1];break}
 return {k:k,rec:rec,kk:kk,fit:fit,alt:alt,why:why}}
function fnName(k){return FUN[k][0]}
function lowerCase1(s){return s.charAt(0).toLowerCase()+s.slice(1)}

/* ---------- Meta explainer (before the focus groups) ---------- */
function metaExplainer(){
 var h='<h3>How Meta decides who sees your ads</h3><p>Before choosing who to speak to, it helps to know how Meta picks an ad for a person. In short: your ad has to be easy for Meta to match to the right person, and the ad itself does most of that work.</p>';
 h+='<div class="g3"><div class="dcard"><span class="tag">Step 1</span><h4 style="margin-top:8px">Andromeda: the shortlist</h4><p>Every time someone opens Facebook or Instagram, tens of millions of ads could be shown. Andromeda is Meta’s retrieval system. It cuts that pile down to a few thousand ads that could suit that person.</p></div>'+
  '<div class="dcard"><span class="tag">Step 2</span><h4 style="margin-top:8px">Ranking: the winner</h4><p>A larger ranking model then scores the shortlist and picks the ad to show. It weighs how likely the person is to take the action you asked for, such as sending a lead form or a message.</p></div>'+
  '<div class="dcard"><span class="tag">Behind both</span><h4 style="margin-top:8px">GEM: the teacher</h4><p>GEM is Meta’s Generative Ads Recommendation Model, a very large model trained in a similar way to large language models. It learns from advertiser goals, creative formats, results you report back and how people behave, then passes what it learns to the smaller models that rank ads on Facebook and Instagram.</p></div></div>';
 h+=call('<b>What changed in October 2026:</b> Meta announced an overhaul of Andromeda, a new version of GEM and a new model called GenRecs. Many marketers call this “Andromeda 2.0”, but that is an industry nickname, not Meta’s name for it. Meta says GenRecs describes ads by shared traits, so a new ad can borrow what the system already knows about similar ads, which helps new ads get delivered.');
 h+='<h4>What this means for your ads</h4>'+lis(['<b>The ad is the targeting.</b> Meta reads your video, picture and words to decide who might care. An ad that clearly says who it is for and what you do is easier to match than a vague one.','<b>Make ads that are truly different.</b> Different group, different angle, different format. Ads that look and sound alike tend to be treated as one ad, so a new colour or headline does not count as a new idea. Meta publishes no required number of ads, so use the plan in the next tab for how many to make.','<b>Keep audiences broad.</b> Narrow interest stacks work against a system that is already finding people for you. Let each ad call out its group and let Meta find them.','<b>Send back good signals.</b> Install the Pixel and Conversions API, and where you can, report qualified leads and booked calls, not only form fills. GEM learns from what you tell it counts as a good result.','<b>Be patient and change one thing at a time.</b> Each new ad needs time to be tested. Editing everything every day resets what the system has learned.']);
 h+='<p class="mini">Sources: Meta Engineering on <a href="https://engineering.fb.com/2024/12/02/production-engineering/meta-andromeda" target="_blank" rel="noopener">Andromeda</a> and <a href="https://engineering.fb.com/2025/11/10/ml-applications/metas-generative-ads-model-gem-the-central-brain-accelerating-ads-recommendation/" target="_blank" rel="noopener">GEM</a>; AdExchanger’s report on Meta’s <a href="https://adexchanger.com/ai/meta-has-a-new-ad-ranking-system-built-on-llms-plus-upgrades-to-andromeda-and-gem" target="_blank" rel="noopener">28 October 2026 announcement</a>. The practical points above are our reading of how this works, not Meta rules.</p>';
 return h}

/* ---------- focus groups ---------- */
function svcFocus(){
 var pk=PACK(),nm=catName(),prof=PROF[pk.n]||PROF['your service'];
 var h='<h2>Focus groups and ad angles</h2><p class="lede">Built for <b>'+esc(nm)+'</b> in <b>'+esc(mktName())+'</b>'+(V.bt===2?', selling <b>'+esc(lab('offer').toLowerCase())+'</b>':'')+', and for the gap found in your competitor review.</p>';
 h+=call('<b>Market note:</b> '+esc(mkt().note));
 var fl=flagText();if(fl)h+=call('<b>Ad policy note:</b> '+esc(fl),true);
 h+=metaExplainer();
 h+='<h3>Your focus groups</h3><p>Each group below is a different kind of buyer. Make ads for one group at a time so Meta can match each ad to the right people. Start with Group 1.</p>';
 pk.per.forEach(function(p,i){var f=prof[i];if(!f)return;
  h+='<div class="dcard fg"><span class="tag">Group '+(i+1)+(i===0?': test first':'')+'</span><h4 style="margin-top:8px">'+esc(p[0])+'</h4>'+
  '<dl class="fgl"><dt>Who they are</dt><dd>'+esc(p[1])+'</dd>'+
  '<dt>Income status</dt><dd>'+esc(incTxt(f))+'. <span class="mini">Our estimate for planning, not from your data.</span></dd>'+
  '<dt>Lifestyle</dt><dd>'+esc(f[3])+'</dd>'+
  '<dt>Pain points</dt><dd>'+esc(f[4])+'</dd>'+
  '<dt>Why they would be interested</dt><dd>'+esc(f[5])+'</dd></dl>'+
  '<h5>Ad angles to hook them</h5>'+lis(f[6].map(function(a){return '<b>'+esc(a[0])+'</b> <span class="mini">('+esc(a[2])+')</span><br>First line: “'+esc(a[1])+'”'}))+'</div>'});
 h+='<h3>How to reach each group, by funnel stage</h3>'+tbl(['Group','Top of funnel: get attention','Middle of funnel: build trust','Bottom of funnel: convert'],pk.per.map(function(p){var s=stageRow(p);return ['<b>'+esc(p[0])+'</b>',lis(s[0]),lis(s[1]),lis(s[2])]}));
 var n=catName();
 h+='<h3>How to find them in ads</h3>'+lis(['<b>Meta:</b> start with broad targeting in '+esc(mktName())+' and let each ad’s hook do the finding. Test a few interest ideas for '+esc(n)+' inside Ads Manager, and build custom audiences from video viewers, page visitors and past leads or clients.','<b>Google:</b> search intent such as “'+esc(n)+' near me”, “'+esc(n)+' cost” and “best '+esc(n)+'”, plus YouTube for demand.','<b>Lead form questions:</b> ask 3 or 4: what they need, their timeline, their budget range, and the best time to call. This keeps cost per lead honest.']);
 return h}

/* ---------- content pillars ---------- */
function svcPillars(){
 var pk=PACK(),px=PILX[pk.n]||PILX['your service'],v=volume(),nm=catName();
 var h='<h2>Content pillars</h2><p class="lede">Four themes to repeat across your ads and page, each doing a different job for the focus groups, and a Meta creative plan sized to your budget.</p>';
 h+=call('<b>Why pillars matter on Meta:</b> the system learns from what your ads show and say. Four clear themes give it genuinely different ads to test, and give each focus group something that speaks to them. Make ideas inside a pillar different from each other, not the same ad in new colours.');
 h+='<div class="g2">'+pk.pil.map(function(p,i){var x=px[i];if(!x)return '';
  var who=pk.per[i%pk.per.length][0];
  return '<div class="dcard"><span class="tag">Pillar '+(i+1)+'</span><h4 style="margin-top:8px">'+esc(p[0])+'</h4><p>'+esc(p[1])+'.</p><dl class="fgl"><dt>Job it does</dt><dd>'+esc(x[2])+'</dd><dt>Funnel stage</dt><dd>'+esc(x[0])+' of funnel</dd><dt>Best formats</dt><dd>'+esc(x[1])+'</dd><dt>Speaks most to</dt><dd>'+esc(who)+'</dd><dt>Ideas to start with</dt><dd>'+x[3].map(esc).join('; ')+'.</dd></dl></div>'}).join('')+'</div>';
 if(L.comps.length)h+='<h3>Ideas drawn from your competitors</h3>'+lis(L.comps.map(function(c){return '<b>Against '+esc(c)+':</b> make content about '+esc(pk.gap)+', as a short video and a carousel.'}));
 /* reuse the original creative refresh check, weekly plan, concepts and calendar from the shared builder */
 var base=_svcPillars0(),j=base.indexOf('<h3>Your creative refresh check</h3>');
 h+=base.slice(j);
 return h}

/* ---------- funnels ---------- */
function svcFunnels(){
 var P=funnelPick(),kk=P.kk,f=FUN[kk],nm=catName();
 var h='<h2>Funnels</h2><p class="lede">'+(P.rec?'You were not sure which funnel to use, so we recommend <b>'+esc(f[0])+'</b> for '+esc(nm)+'.':isRan()?'You use <b>'+esc(f[0])+'</b> today. Here is the funnel with the numbers to watch at each step.':'You plan to use <b>'+esc(f[0])+'</b>. Here is how to build it.')+' Further down, we check whether another funnel could work better for you and show how to set it up and measure it.</p>';
 h+='<h3>'+(P.rec?'Recommended':'Your')+' funnel: '+esc(f[0])+'</h3>'+tbl(['Step','What happens','Metric to watch'],f[1].map(function(r,i){return ['<b>'+(i+1)+'. '+r[0]+'</b>',r[1],r[2]]}));
 if(isRan()){var c=V.challenge,msg=['High cost per lead with low quality usually means the form or offer attracts the wrong people. Add 3 to 4 qualifying questions, and state price or a minimum commitment in the ad.','No leads usually means the ad or offer is not getting attention. Test three new concepts, check tracking is firing, and confirm the page loads fast on mobile.','Leads that do not become clients usually point to slow follow-up or no qualification. Reply within an hour and score leads before booking calls.'][c];
  if(msg)h+=call('<b>For your biggest problem:</b> '+msg)}
 h+='<h3>Qualifying questions to add</h3>'+lis(['What do you need help with right now?','When do you want to start?','What is your budget range?','Best time to reach you?']);
 /* assessment of other funnels */
 h+='<h3>Which other funnels could work for '+esc(nm)+'</h3><p>We looked at seven funnels against how '+esc(nm)+' usually sell: how big the decision is, how long it takes and where buyers ask questions. Here are the best fits.</p>';
 var rows=[['<b>'+esc(f[0])+'</b><br><span class="tag">'+(P.rec?'Recommended':'Your funnel')+'</span>','The funnel above.']];
 P.fit.forEach(function(x,i){if(x[0]===kk)return;rows.push(['<b>'+esc(fnName(x[0]))+'</b><br>'+(x[0]===P.alt?'<span class="tag">Test next</span> ':'')+'<span class="mini">Fit: '+(i===0?'high':'good')+'</span>',esc(x[1])])});
 h+=tbl(['Funnel','Why it fits '+esc(nm)],rows);
 var skipped=[];for(var s=0;s<FUN.length;s++){if(s!==kk&&!P.fit.some(function(x){return x[0]===s}))skipped.push(fnName(s))}
 if(skipped.length)h+='<p class="mini">Lower fit for '+esc(nm)+' right now: '+esc(skipped.join(', '))+'. We can revisit them once the first two are steady.</p>';
 /* alternative funnel in full */
 if(P.alt!=null){var a=FUN[P.alt],ar=FUN[P.alt][1],idx=P.alt;
  h+='<h3>The funnel to test next: '+esc(a[0])+'</h3>'+call('<b>Why this one:</b> '+esc(P.why)+' It sends people through a different door from '+esc(f[0])+', so you learn which route brings more clients per rupee.');
  h+='<h4>The steps, and how to use each one</h4>'+tbl(['Step','What happens','Metric to watch'],ar.map(function(r,i){return ['<b>'+(i+1)+'. '+r[0]+'</b>',r[1],r[2]]}));
  h+='<h4>How to set it up</h4><ol class="notes">'+FSETUP[idx].map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol>';
  var pkc=PACK(),r=cplRange(),mid=(r[0]+r[1])/2;
  var m=[['Cost per lead','Ad spend ÷ leads','Planning range for '+esc(nm)+': '+mS(r[0])+' to '+mS(r[1])],['Cost per qualified lead','Ad spend ÷ leads that match your qualifying answers','Should sit close to cost per lead. A wide gap means weak qualification.'],['Contact rate','Leads you spoke to ÷ all leads','Reply within an hour to keep this high'],['Booking rate','Calls or visits booked ÷ leads you spoke to','Compare with your main funnel'],['Show-up rate','Attended ÷ booked','Reminders lift this'],['Close rate','New clients ÷ attended','Planning range, lead to client: '+pkc.conv[0]+'% to '+pkc.conv[1]+'%'],['Cost per client','Ad spend ÷ new clients','The number to compare funnels by. A cheap lead that never buys is not cheap.']].concat(FMEAS[idx].map(function(x){return [x[0],x[1],'Funnel-specific. Watch the trend week to week']}));
  h+='<h4>How to measure it</h4>'+tbl(['Metric','How to work it out'],m.map(function(x){return ['<b>'+x[0]+'</b>',x[1]+'<br><span class="mini">'+x[2]+'</span>']}));
  var ev=['Tag every ad link with utm_source=meta and utm_campaign='+fnName(idx).toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'')+' so each lead keeps its funnel in your CRM.','Give each funnel its own campaign in Ads Manager so spend and leads are never mixed.','Record a stage for every lead in one pipeline: new, contacted, qualified, booked, attended, client, lost. Review it every week.'];
  h+=lis(ev);
  var mo=volume().monthly,tb=Math.round(mo*0.3/(IN()?1000:50))*(IN()?1000:50);
  h+='<h4>How to run the test fairly</h4>'+lis(['<b>Budget:</b> keep about 70% of spend on '+esc(f[0])+' and put about 30% (about '+mS(tb)+' a month at your starting budget) on '+esc(a[0])+'.','<b>Same offer, same audience, same weeks.</b> Change only the funnel.','<b>Give it 4 weeks</b> and wait for at least about 30 leads in each funnel before you compare rates. That is a rule of thumb, not a guarantee.','<b>Decide on cost per client</b>, not cost per lead. If '+esc(a[0])+' is cheaper per client, move more budget to it in steps of about 20%. If not, stop it and try the next fit.']);
  if(!qualified())h+=call('With a smaller budget, run one funnel well before testing a second. Start this test once the main funnel has about four steady weeks of data.')}
 return h}

/* ---------- retention, funnel by funnel ---------- */
function svcRet(){
 var P=funnelPick(),kk=P.kk,fn=P.k<0?fnName(kk):FUN[P.k][0];
 var h='<h2>Retention marketing</h2><p class="lede">For a '+esc(TYPEWORD())+' like yours, retention means nurturing each lead at the right stage until they decide. The first stages depend on the funnel, so each funnel gets its own table. Built for '+esc(P.rec?fnName(kk)+' (recommended)':fn)+'.</p>';
 h+='<h3>'+esc(fnName(kk))+': stage by stage</h3>'+tbl(['Stage','Entry rule','Follow-up','Metric'],RETF[kk].concat(RETTAIL));
 if(P.alt!=null){
  h+='<h3>If you add '+esc(fnName(P.alt))+'</h3><p>Leads from this funnel start in a different place, so they need different first messages. From the booking stage onwards the stages are the same as above.</p>';
  h+=tbl(['Stage','Entry rule','Follow-up','Metric'],RETF[P.alt]);
  h+='<h4>Running two funnels in one pipeline</h4>'+lis(['<b>One pipeline, one tag for the source.</b> Every lead carries its funnel tag, so you can compare cost per client and close rate by funnel.','<b>One message stream per person.</b> If someone comes in through both funnels, stop the second sequence and keep the first. Never send two nurture flows at once.','<b>Cap messages across funnels.</b> Set a weekly maximum per person for WhatsApp, SMS and email combined.','<b>Stop every sequence when they book or buy,</b> and start the booked-stage reminders.','<b>Review by funnel every week:</b> contact rate, booking rate, show-up rate, close rate and cost per client.'])}
 var cr=lab('crm');
 h+='<h3>Your set-up</h3>'+lis([isRan()?'<b>CRM:</b> '+esc(cr)+'. '+(V.crm===0?'Keep stages and owners clean.':'Move every lead into one pipeline with these stages and an owner.'):'<b>CRM:</b> '+esc(cr)+'. Start with a simple pipeline using the stages above.',isRan()?'<b>Qualification:</b> '+esc(lab('qualify'))+'. Score each lead against your qualifying questions before booking.':'<b>Qualification:</b> add 3 to 4 questions to your form and score each lead.','Reply to every new lead within an hour during working hours.']);
 h+='<h3>Consent and channel rules</h3>'+lis(['<b>WhatsApp:</b> business-initiated messages need opt-in and an approved template, and are billed by category and country.',IN()?'<b>SMS in India:</b> needs DLT registration and an opt-out. India’s data protection consent duties start in May 2027, so keep consent records from now.':'<b>Elsewhere:</b> check local law for your market, such as GDPR and PECR, or TCPA and CAN-SPAM.','Never message bought or scraped lists.']);
 h+=sample('Sample: the live version writes the full message copy for each flow, in your language, and a tool stack and monthly cost estimate.');
 return h}

pFocus=function(){return isD2C()?_svcFocus0():svcFocus()};
pPillars=function(){return isD2C()?_svcPillars0():svcPillars()};
pFunnels=function(){return svcFunnels()};
pRet=function(){return isD2C()?_svcRet0():svcRet()};
