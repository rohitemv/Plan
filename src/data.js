"use strict";
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var V={},L={comps:[]},st={paid:false,deadline:0,interested:false};
var EVLOG=[];
function ev(name,note){EVLOG.push(name+(note?' ('+note+')':''));var o=$('#log');if(o){o.innerHTML=EVLOG.map(function(e){return '<li>'+esc(e)+'</li>'}).join('')}}

/* ---------- markets and money ---------- */
var MARKETS=['India','USA','UK','Australia','UAE','Europe','Other'];
var MK=[
 {cc:'IN',mult:1,note:'India is mobile-first and WhatsApp-first. City tier changes both price sensitivity and cost per lead, so test metros and tier-2 cities separately.'},
 {cc:'US',mult:4,note:'The USA has higher costs per lead and sale. Buyers expect reviews, clear return terms and fast replies by SMS or email.'},
 {cc:'GB',mult:3.5,note:'The UK sits between the two: strong trust and delivery expectations, and email and SMS consent rules (PECR, GDPR) apply.'},
 {cc:'AU',mult:3.5,note:'Australia has a smaller audience, so creative fatigue shows up faster. Keep creative fresh and check consumer and privacy rules.'},
 {cc:'AE',mult:3,note:'The UAE is multilingual and WhatsApp-heavy. Run English first, then test Arabic, and mind the mix of residents and expats.'},
 {cc:'ALL',mult:3,note:'Europe is many markets, not one. Pick one or two countries first, localise language and check GDPR consent for every channel.'},
 {cc:'ALL',mult:2.5,note:'Because this is a new market for you, start with one city or country and prove cost and conversion before widening.'}
];
function IN(){return V.market===0||V.market==null}
function inr(n){return '₹'+Math.round(n).toLocaleString('en-IN')}
function money(n){return IN()?inr(n):'$'+Math.round(n).toLocaleString('en-US')}
function mkt(){return MK[V.market==null?0:V.market]}
function mktName(){return V.market===6&&V.marketx?V.marketx:MARKETS[V.market==null?0:V.market]}

/* ---------- category packs (template text; the live version writes these from the site and competitors) ---------- */
/* per: [label, description, TOF hook]; ang: [name, description]; pil: [name, description] */
var D2C=[
{n:'fashion and apparel',gap:'real-body proof and honest sizing',rep:false,
 per:[['Style-conscious women, 22–35','Discover through reels and creators. Care about fit, fabric and easy returns.','Is this the fit you have been looking for? See it on three body types.'],['Occasion shoppers, 25–40','Buy for weddings, festivals and work. Need confidence about size and delivery dates.','Need it by Friday? Here is what arrives on time.'],['Repeat wardrobe builders','Already bought once. Respond to new drops and styling ideas.','One piece, five ways: the capsule that works.']],
 ang:[['Fit you can trust','Real-body try-ons with size and fabric details on screen.'],['One piece, five ways','Styling reels that make one purchase feel versatile.'],['Fabric close-up','Texture, stitching and wash tests that prove quality.'],['Easy exchange','The exchange process shown step by step to remove purchase fear.']],
 pil:[['Styling ideas','Outfit formulas, occasion edits, capsule wardrobes'],['Fit and fabric education','Size guides, fabric care, how to read a size chart'],['Behind the making','Pattern, stitching, the people who make it'],['Customer wardrobes','Real customers wearing the piece, unedited']]},
{n:'home decor',gap:'room-level proof and real before and after',rep:false,
 per:[['New homeowners, 27–40','Furnishing a first or second home. Want pieces that suit the room, not just a nice photo.','One corner, one piece, a different room.'],['Renters and apartment dwellers','Small upgrades that do not need drilling or a contractor.','Five upgrades that need no drilling.'],['Gift buyers','Housewarming gifts. Need delivery confidence and good packaging.','The housewarming gift that arrives ready to give.']],
 ang:[['Before and after','One corner, one piece, a visible change.'],['Sized for your room','Dimensions shown against a sofa, a shelf, a doorway.'],['Unboxing without the fear','Packaging and breakage protection, shown on camera.'],['Style it three ways','The same piece in three real rooms.']],
 pil:[['Room makeovers','Budget-first before and afters'],['How to choose','Size, colour and material guides'],['Care and craft','Materials, finishes, how pieces are made'],['Customer homes','Real rooms from real customers']]},
{n:'health and wellness',gap:'plain-language ingredient proof and routine, not claims',rep:true,
 per:[['Routine builders, 25–40','Already try supplements or healthy swaps. Want something simple they can keep doing.','What is actually inside, ingredient by ingredient.'],['Busy professionals','Want convenience and visible effort from the brand, not a long reading list.','A 2-minute routine that fits a full workday.'],['Family buyers','Buy for parents or children. Read labels and ask for proof.','Read the label with us before you buy.']],
 ang:[['What is actually inside','A label walk-through that names each ingredient and its job.'],['The 30-day routine','A simple daily routine shown from day one.'],['Made, tested, batch-coded','Testing and batch information shown on camera.'],['Questions we get asked','Short answers to the questions in your comments.']],
 pil:[['Routine education','Small habits that fit a normal day'],['Ingredient explainers','What it is, why it is there, how much'],['Quality and testing','Sourcing, batches, lab reports'],['Customer routines','How real customers use it']]},
{n:'skincare and beauty',gap:'skin-type specific proof and routines',rep:true,
 per:[['Concern-led buyers, 20–35','Search for a fix: dryness, dullness, texture. Trust ingredients and honest proof.','Three steps, morning and night. That is the whole routine.'],['Routine minimalists','Want three steps that work, not a ten-step shelf.','Replace five products with three. Here is how.'],['Gift and trial buyers','Start with a mini or a set before committing to a full routine.','Try the routine for less before you commit.']],
 ang:[['Skin type first','Content built for one skin type at a time, not everyone.'],['The three-step routine','A short, real routine shown morning and night.'],['Ingredient, explained','Short breakdowns of the hero ingredient and the evidence.'],['Texture and application','Close-ups of texture, absorption and finish.']],
 pil:[['Skin education','Ingredients, routines, common mistakes'],['Routine demos','Morning and night routines for each skin type'],['Proof','Customer results with honest timelines'],['Founder or expert voice','Why the formula exists and how it is tested']]},
{n:'food and beverage',gap:'taste proof and ingredient transparency',rep:true,
 per:[['Health-curious households, 28–45','Swap staples for better options, but need taste and ease to match.','The swap your family will not notice.'],['Snack and gifting buyers','Buy for self and for others. Look for premium packaging and freshness.','Fresh from the batch to your door.'],['Repeat pantry shoppers','Reorder staples on a cycle. Respond to bundles and subscriptions.','Never run out: the monthly pantry bundle.']],
 ang:[['Taste first','The first bite, honest reactions, no script.'],['Read the label with me','Ingredient list walk-through.'],['Ready in ten minutes','Simple recipes that use the product.'],['Fresh from batch to door','Batch date, packing and dispatch shown on camera.']],
 pil:[['Recipes and uses','Quick, repeatable meals'],['Label literacy','What the ingredients mean'],['Sourcing and making','Where it comes from, how it is made'],['Customer kitchens','Real customers cooking and eating']]},
{n:'gifting',gap:'occasion-led proof and delivery certainty',rep:false,
 per:[['Occasion planners, 25–45','Buy for birthdays, festivals and anniversaries. Need dates, packaging and personalisation to feel safe.','The gift that arrives before the occasion.'],['Corporate gifters','Buy in bulk. Need quality samples, branding options and invoices.','Gifting 50 people? Here is how it works.'],['Last-minute buyers','Need fast delivery and a clear cut-off date.','Order by 4 pm, delivered tomorrow.']],
 ang:[['The unboxing moment','The reveal, filmed as the receiver sees it.'],['Gift in 3 minutes','Pick, personalise, ship, shown start to finish.'],['Cut-off dates','Clear delivery promises before each occasion.'],['What to gift whom','Simple guides by relationship and budget.']],
 pil:[['Occasion guides','Festival, birthday and anniversary ideas'],['Unboxings','Receiver reactions and packaging detail'],['Personalisation','What can be customised and how'],['Corporate gifting','Bulk and branding options']]},
{n:'spiritual and lifestyle',gap:'authentic provenance and gentle usage guidance',rep:false,
 per:[['Seekers building a practice, 25–45','Want authentic items and clear guidance on how to use them.','Where this comes from and how to use it.'],['Gift buyers for family','Buy for festivals and rituals. Look for provenance and packaging.','A gift with a story you can tell.'],['Home-ritual households','Reorder items for regular practice.','A daily ritual in five minutes.']],
 ang:[['Where it comes from','Provenance and craft shown plainly.'],['How to use it','Step-by-step guidance without exaggerated claims.'],['A daily ritual','A small routine shown in a real home.'],['What is inside the box','Calm unboxing with item details.']],
 pil:[['Practice guidance','How to start, how to continue'],['Provenance','Sourcing and craft stories'],['Rituals','Daily and festival routines'],['Community stories','How customers use it at home']]},
{n:'your category',gap:'proof that competitors skip',rep:false,
 per:[['Problem-aware buyers','Know the problem and are comparing options. Need proof and a clear offer.','The problem, named clearly, and how we solve it.'],['Referral buyers','Hear about you from friends. Need to see the brand is real before buying.','Why customers recommend us to a friend.'],['Repeat buyers','Already bought once. Respond to new launches and bundles.','New this month for people who already know us.']],
 ang:[['The problem, named clearly','Open with the exact problem your buyer has.'],['Proof, not promises','Real customers, real results, real numbers.'],['How it works','A simple demo of the product in use.'],['Questions we get asked','Short answers to common objections.']],
 pil:[['Education','Teach the buyer how to choose'],['Proof','Customer stories and results'],['Behind the brand','Who makes it and why'],['Offers and launches','New drops and bundles']]}
];
var SVC=[
{n:'real estate',cta:'book a site visit',flag:'housing',cpl:[500,1500],conv:[0.5,1.5],gap:'real site footage, total cost and builder track record',
 per:[['First-time homebuyers, 28–40','Comparing projects and loan options. Worry about overpaying or an unreliable builder.','Buying your first home? Here is the real cost, step by step.'],['Investors and NRIs, 32–55','Look for yield, appreciation and clear paperwork, often from far away.','What does this project actually return? Here are the numbers.'],['Upgraders, 35–50','Moving to a larger home for family. Care about schools, commute and community.','The 3BHK upgrade: what changes for your family and your budget.']],
 ang:[['Walkthrough, not render','Real site and sample-flat walkthroughs.'],['Total cost, spelled out','Price, payment plan and charges in one clear video.'],['Builder track record','Delivered projects and registration details.'],['Neighbourhood life','Schools, commute and daily routine near the project.']],
 pil:[['Buyer education','Loan, registration and payment-plan explainers'],['Project proof','Construction updates, site visits, delivered projects'],['Location stories','What living in the area looks like'],['Investor view','Rental yield and appreciation facts with sources']]},
{n:'schools',cta:'book a campus visit',flag:'',cpl:[250,800],conv:[4,10],gap:'real classroom proof and clear admissions answers',
 per:[['Parents of nursery to primary, 28–40','Choosing a first school. Care about safety, teachers and distance.','Choosing a school? Here is what a normal school day looks like.'],['Parents moving cities','Need a school fast and want clear fees and admission steps.','New to the city? Admissions explained in two minutes.'],['Parents of middle schoolers','Comparing boards, activities and results.','What the next five years here look like.']],
 ang:[['A day in school','Unscripted classroom and campus footage.'],['Admissions made simple','Dates, fees and documents in one video.'],['Teacher voices','Teachers explaining how they teach.'],['Parent stories','Real parent experiences, with permission.']],
 pil:[['Admissions help','Process, dates, documents'],['Learning approach','How classes work'],['Campus life','Activities, safety, facilities'],['Parent voices','Stories and Q&A']]},
{n:'education institutes',cta:'book a free counselling session',flag:'',cpl:[300,900],conv:[3,8],gap:'outcome proof with real details, and clear fees',
 per:[['Students after school, 17–22','Choosing a course or career path. Worry about job outcomes and fees.','Which course leads to which job? A clear map.'],['Working professionals, 24–35','Upskilling for a raise or a switch. Short on time.','Upskill without leaving your job: how a week looks.'],['Parents funding the course','Compare institutes on fees, outcomes and safety.','Five questions to ask any institute before you pay.']],
 ang:[['Course to career map','Shows exactly where a course leads.'],['A week in the course','Real schedule and effort.'],['Alumni outcomes','Real alumni with permission and facts.'],['Fees and EMI, clearly','Costs without surprises.']],
 pil:[['Career guidance','Roles, salaries, skills'],['Course previews','Sample lessons'],['Alumni stories','Real journeys'],['Admissions help','Eligibility, fees, EMI']]},
{n:'dental clinics',cta:'book a consultation',flag:'health',cpl:[300,900],conv:[3,8],gap:'transparent treatment steps and price clarity',
 per:[['Smile-makeover seekers, 24–40','Considering aligners, whitening or veneers. Want to know price and process.','What the first visit actually involves, step by step.'],['Parents booking for the family','Want a clinic that is gentle with children and clear about costs.','Choosing a dentist for your family? What to look for.'],['Maintenance patients','Come for regular check-ups and cleaning. Respond to reminders and packages.','A yearly care plan, explained simply.']],
 ang:[['What the first visit looks like','Walk-through of a visit, start to finish.'],['Treatment explained','Short clips on common treatments.'],['Meet the doctor','The doctor explains approach and credentials.'],['Price clarity','What affects the cost, without hidden charges.']],
 pil:[['Treatment education','What it is, how long, how it feels'],['Clinic trust','Doctors, hygiene, technology'],['Patient stories','With written consent'],['Dental care tips','Daily care and simple myths']]},
{n:'skin clinics',cta:'book a skin consultation',flag:'health',cpl:[400,1200],conv:[3,8],gap:'doctor-led explanation and realistic timelines',
 per:[['Adults researching treatments, 22–38','Want a doctor, not a salesperson. Compare clinics on credentials and process.','A treatment decision starts with an assessment. Here is how ours works.'],['Pre-event planners, 25–40','Planning for a wedding or event with a deadline.','Planning around an event? A realistic timeline for skin care.'],['Maintenance clients','Return for regular treatments. Respond to packages and reminders.','How a regular plan keeps results on track.']],
 ang:[['Consultation walk-through','What happens in a first consultation.'],['Doctor explains','The doctor talks about a treatment and who it suits.'],['Realistic timelines','How many sessions, how long, what to expect.'],['Process, not promise','Clean visuals of the process without exaggerated before-and-after claims.']],
 pil:[['Skin education','Treatments, aftercare, myths'],['Doctor credibility','Qualifications and approach'],['Process and safety','Equipment, hygiene, consent'],['Client stories','Consent-based and realistic']]},
{n:'salons',cta:'book a visit',flag:'',cpl:[100,350],conv:[8,20],gap:'real transformations and a clear price menu',
 per:[['Regular groomers, 22–40','Visit monthly. Care about stylist, hygiene and time.','Your monthly visit, done right: what to expect.'],['Occasion bookers, 22–35','Bridal, party, festival. Plan ahead and want portfolios.','Booking for an occasion? Here is how we plan it.'],['Service seekers','Look for hair or skin services. Need price and result clarity.','What each service costs and what you get.']],
 ang:[['Transformation reel','Real before and after of a service.'],['Meet the stylist','The artist behind the work.'],['Price menu, clearly','Services and prices on screen.'],['Hygiene and products','What products and tools you use.']],
 pil:[['Style ideas','Looks and trends'],['Service explainers','What each service is'],['Behind the chair','Team and process'],['Client stories','Consent-based']]},
{n:'gyms',cta:'book a free trial',flag:'health',cpl:[150,450],conv:[6,15],gap:'real member journeys and a clear trial offer',
 per:[['Beginners, 20–35','Want to start but feel unsure. Need coaching and a friendly environment.','Starting from zero? Your first week at the gym, made simple.'],['Busy professionals, 28–45','Need flexible hours and efficient workouts.','45 minutes, three days a week: a plan that fits work.'],['Goal-driven members, 22–40','Training toward a date. Want structure and tracking.','What a 12-week plan looks like, week by week.']],
 ang:[['First week, filmed','What a new member does.'],['Trainer explains','Short tips from a trainer.'],['Member journey','Real members with consent.'],['Facility tour','Equipment and timings.']],
 pil:[['Training basics','Form and routines'],['Member stories','Real progress'],['Trainer voices','Coaching approach'],['Community','Classes and events']]},
{n:'retreat centers',cta:'book a discovery call',flag:'',cpl:[600,2000],conv:[0.5,2],gap:'real guest experience, daily schedule and total cost',
 per:[['Professionals needing a break, 28–45','Looking for a real pause and a structured reset.','What five days away actually looks like, hour by hour.'],['Practitioners and seekers, 25–50','Want depth and guidance in a trusted setting.','Who guides the retreat and how they teach.'],['Couples and friends planning together','Want a shared experience with clear logistics.','Planning with someone? Here is the full plan and cost.']],
 ang:[['Daily schedule','An hour-by-hour day.'],['Meet the hosts','Facilitators and approach.'],['Guest voices','Real guests with consent.'],['Total cost, clearly','What is included and what is not.']],
 pil:[['Programme detail','Days, sessions, food, rooms'],['Place and people','Location and hosts'],['Guest stories','Consent-based'],['Preparation guide','What to bring, travel']]},
{n:'your service',cta:'book a consultation',flag:'',cpl:[300,900],conv:[3,8],gap:'proof, process and price clarity that competitors skip',
 per:[['Researchers comparing options','Know they need the service and are comparing providers.','Five questions to ask before you choose a provider.'],['Referral-led buyers','Hear about you from friends. Need to see you are real.','Why our customers recommend us.'],['Ready-to-book buyers','Need a clear next step and a fast reply.','Book in two minutes. Here is what happens next.']],
 ang:[['Process, shown','What the first visit or call looks like.'],['Proof, not promises','Real customers and real outcomes.'],['Price clarity','What affects cost.'],['Meet the team','The people behind the work.']],
 pil:[['Education','How to choose a provider'],['Proof','Customer stories'],['Behind the scenes','Team and process'],['Offers','Current offers and slots']]}
];
var COACH=[
{n:'finance coaches',cta:'book a free strategy call',flag:'finance',cpl:[200,700],conv:[1,4],gap:'plain-language education without return promises',
 per:[['Salaried professionals, 28–42','Want to organise money and invest with confidence.','Where should your first ₹10,000 a month go? A simple framework.'],['Business owners, 32–50','Mix personal and business money and want structure.','Separate business and personal money in three steps.'],['Pre-retirees, 45–58','Plan the next stage and want clarity.','Five questions to answer before you plan retirement.']],
 ang:[['Simple framework','One framework explained clearly.'],['Myth vs fact','Common money myths.'],['Case walkthrough','A realistic example with no promises.'],['Ask the coach','Answers to common questions.']],
 pil:[['Money basics','Frameworks'],['Mistakes to avoid','Common errors'],['Case examples','Illustrative, no promises'],['Coach story','Why you teach this']]},
{n:'business coaches',cta:'book a strategy call',flag:'',cpl:[250,900],conv:[1,4],gap:'specific frameworks and a clear client process, not income claims',
 per:[['Founders stuck on growth','Doing everything themselves and plateaued.','The three things that keep a founder at the same revenue.'],['New consultants and freelancers','Want a repeatable way to get clients.','A simple client-getting system you can run in a week.'],['Team leaders, 30–45','Want to lead better and delegate.','How to delegate without losing quality.']],
 ang:[['Framework teardown','Walk through one framework.'],['Client story','Real client, with consent.'],['Mistake of the week','One common mistake and the fix.'],['Behind the programme','What the work looks like.']],
 pil:[['Frameworks','Systems and checklists'],['Client case studies','With consent'],['Founder lessons','Honest lessons'],['Programme previews','What happens inside']]},
{n:'life coaches',cta:'book a discovery call',flag:'health',cpl:[150,600],conv:[1,4],gap:'a clear process and clear boundaries (coaching is not therapy)',
 per:[['Career changers, 26–40','Exploring a change and want structure.','Considering a career change? Five questions to ask yourself first.'],['New managers and leaders','Adjusting to responsibility.','Your first 90 days as a leader: a simple plan.'],['People in transition, 30–50','New routines after a life change.','A weekly reset routine that takes 20 minutes.']],
 ang:[['One question, one exercise','A short guided exercise.'],['Client journey','Consent-based story.'],['How sessions work','Process and boundaries.'],['Common myths','What coaching is and is not.']],
 pil:[['Exercises','Tools to try'],['Client journeys','With consent'],['How coaching works','Process'],['Coach story','Approach']]},
{n:'fitness coaches',cta:'book a free consultation',flag:'health',cpl:[150,500],conv:[2,6],gap:'a real client process and realistic timelines',
 per:[['Busy professionals, 26–42','Need efficient plans and accountability.','Three workouts a week, 40 minutes each: the plan.'],['Beginners starting out','Want guidance without pressure.','Your first four weeks: what to do and what to skip.'],['Goal-based clients','Training toward a result with a date.','How a 12-week plan is built.']],
 ang:[['Plan walkthrough','How a week looks.'],['Form checks','Short coaching clips.'],['Client journey','Consent-based and realistic.'],['Nutrition basics','Simple habits, no extreme claims.']],
 pil:[['Training basics','Form and plans'],['Habit building','Routines'],['Client journeys','Consent'],['Q&A','Answers to common questions']]},
{n:'therapists',cta:'book an intro session',flag:'health',cpl:[200,800],conv:[2,6],gap:'calm, ethical clarity about what therapy involves',
 per:[['Adults researching therapy, 25–45','Comparing therapy options and formats.','What a first therapy session usually involves.'],['Couples researching support','Looking for a neutral, trained professional.','How couples sessions work.'],['Parents looking for guidance','Seeking help for family dynamics.','How to choose a therapist: five questions to ask.']],
 ang:[['What to expect','First session explained.'],['How to choose a therapist','Education.'],['Approach explained','Method and credentials.'],['Myths about therapy','Facts, no claims.']],
 pil:[['How therapy works','Education'],['Credentials and approach','Trust'],['Self-care tools','General, no diagnosis'],['FAQs','Answers']]},
{n:'your coaching practice',cta:'book a discovery call',flag:'',cpl:[200,800],conv:[1,4],gap:'a clear process and proof that others skip',
 per:[['Researchers comparing coaches','Looking for a fit and a clear process.','Five questions to ask any coach before you start.'],['Referral-led buyers','Hear about you from others. Need proof you are real.','Why clients recommend this work.'],['Ready-to-book buyers','Need a clear next step.','Book a call in two minutes. Here is what happens.']],
 ang:[['How it works','Process, shown.'],['Client story','Consent-based.'],['Myth vs fact','Common doubts.'],['Meet the coach','Approach and credentials.']],
 pil:[['Education','How to choose'],['Proof','Client stories'],['Process','How sessions work'],['Coach story','Why you do this']]}
];
var FLAGS={
 housing:'Real estate ads fall under restricted-category rules in several markets. Age, gender and narrow location targeting can be unavailable, so rely on broad targeting and creative to find buyers. Check the current rule for your market.',
 finance:'Finance and investment ads are restricted in many markets and need disclosures. Do not promise returns, and keep copy educational. Check the current rule and any regulator requirements for your market.',
 health:'Health and wellness ads must not state or imply a viewer’s health condition or personal attribute. Write about the situation or the service, not the person, and check current policy for your market.'
};
function PACK(){var t=V.bt,i=V.cat==null?0:V.cat;var arr=t===0?D2C:t===1?SVC:COACH;
 var p=arr[Math.min(i,arr.length-1)];if(V.catx&&i===arr.length-1){}return p}
function catName(){var t=V.bt;var CATS=catOpts();var lbl=CATS[V.cat==null?0:V.cat]||'';return /^Other/.test(lbl)&&V.catx?V.catx:PACK().n}

/* ---------- questions ---------- */
function catOpts(){return V.bt===0?['Fashion / apparel','Home decor','Health & wellness','Skincare / beauty','Food & beverage','Gifting','Spiritual / lifestyle','Other (please specify)']:
 V.bt===1?['Real estate','Education: schools','Education: institute','Dental clinic','Skin clinic','Salon','Gym','Retreat center','Other (please specify)']:
 ['Finance','Business coach','Life coach','Fitness coach','Therapist','Other (please specify)']}
function bandsBudget(){return IN()?['Under ₹30k','₹30k–60k','₹60k–1.5 lakh','₹1.5 lakh+','Not decided yet']:['Under $700','$700–1,500','$1,500–5,000','$5,000+','Not decided yet']}
function bandsRev(){return IN()?['Under ₹2 lakh','₹2–5 lakh','₹5–15 lakh','₹15–50 lakh','₹50 lakh+']:['Under $3k','$3k–10k','$10k–30k','$30k–100k','$100k+']}
function bandsPrice(){return IN()?['Under ₹10k','₹10k–50k','₹50k–2 lakh','₹2 lakh+']:['Under $200','$200–1,000','$1,000–5,000','$5,000+']}
var SPEND0_IN=[25000,45000,100000,200000,30000],SPEND0_US=[500,1100,3000,7500,700],PRICE_IN=[5000,25000,100000,250000],PRICE_US=[150,600,2500,7500];
var Q={};
function def(id,o){o.id=id;Q[id]=o}
def('bt',{t:'c',q:'What type of business do you run?',o:['D2C / ecommerce brand','Service based business','Coach or consultant'],m:'Thanks. Your plan will be built for this kind of business, not a generic one.'});
def('cat',{t:'c',q:function(){return V.bt===0?'What does your brand sell?':V.bt===1?'What kind of service business is it?':'What kind of coach or consultant are you?'},o:catOpts,m:'Good. We work with businesses like yours, so your plan will use what works there.'});
def('offer',{t:'c',q:'What are you actually selling?',o:['Consultation or 1:1 sessions','Courses or cohorts','Digital products (books, templates)','A mix of these'],m:'That decides the funnel and the offer your ads should lead with.'});
def('site',{t:'t',q:'What is your website or Instagram link?',ph:'yourbrand.com or @yourbrand',m:'Thanks. We read your site and shape the plan around how you present the business.'});
def('market',{t:'c',q:'Which market do you want to target next?',o:MARKETS.slice(0,6).concat(['Other (please specify)']),m:'Noted. Costs, creative and follow-up all change by market, so the plan will too.'});
def('ran',{t:'c',q:'Have you run ads before?',o:['Yes, but I did not get the results I wanted','No, I want to get started'],m:'Thanks. That decides which questions come next.'});
def('aov',{t:'n',q:'What is the average order value (AOV) of your products?',ph:function(){return IN()?'Amount in ₹, for example 1200':'Amount in $, for example 45'},m:'Order value decides how much you can afford to pay for each customer.'});
def('revenue',{t:'c',q:'What is your monthly revenue right now?',o:bandsRev,m:'Good to know. Your plan is built for this stage, not a generic one.'});
def('budget',{t:'c',q:function(){return V.ran===0?'How much do you spend on ads per month?':'What monthly ad budget can you commit to?'},o:function(){var b=bandsBudget();return V.ran===0?b.slice(0,4):b},m:'Got it. Budget decides which levers matter most, so we tune your plan to it.'});
def('runner',{t:'c',q:'Who runs your ads today?',o:['Me / founder','In-house person','Freelancer','Another agency','Nobody yet'],m:'Most owners we talk to are in the same spot. It is fixable.'});
def('challenge',{t:'c',q:'What is your biggest ad problem right now?',o:function(){return V.bt===0?['ROAS dropped and I do not know why','CAC keeps rising','Creatives stop working fast','Cannot scale past current spend','Ads get clicks but few orders']:['High cost per lead and low quality leads','Not getting any leads','Leads come in but few become clients']},m:'That is the first thing your plan will go after.'});
def('creatives',{t:'c',q:'How many new ad creatives do you launch?',o:['None right now','1–3 a month','1–3 a week','4–8 a week','9+ a week'],m:'Meta rewards genuinely different creative. How often you refresh decides how long ads keep working.'});
def('ctypes',{t:'c',q:'What type of creatives do you mostly run?',o:['Mostly reels / video','Mostly single images','Mostly carousels','A mix of formats'],m:'Format variety gives Meta more to match to different people.'});
def('channels',{t:'c',q:'Which channels do you use today?',o:['Meta ads only','Google ads only','Meta + Google','Meta + Google + retention (WhatsApp / email)','None yet'],m:'Thanks. Your plan will show which channel to add next and when.'});
def('tracking',{t:'c',q:function(){return V.bt===0?'Can you track orders and revenue from ads properly?':'Can you track leads and sales from ads properly?'},o:function(){return V.bt===0?['Yes, Pixel + Conversions API verified','Partly, numbers do not match','No, or I am not sure']:['Yes, leads and sales are tracked','Only leads are tracked','No, or I am not sure']},m:'Honest answer. If you cannot trust the numbers, every other decision is a guess.'});
def('repeat',{t:'c',q:'Do you analyse first-time vs repeat customers?',o:['Yes, regularly','Sometimes','No'],m:'This split decides how much you can safely spend to win a new customer.'});
def('breakeven',{t:'c',q:'Do you know your break-even ROAS and target CAC?',o:['Yes, both','Rough idea','No'],m:'Knowing this number stops you from scaling too early or killing a winner.'});
def('web',{t:'f',q:'What do your website numbers look like?',fields:[{k:'bounce',l:'Bounce rate (%)',ph:'for example 55'},{k:'atc',l:'Add-to-cart rate (%)',ph:'for example 4'},{k:'dur',l:'Avg session duration (seconds)',ph:'for example 90'},{k:'cr',l:'Conversion rate (%)',ph:'for example 1.5'}],skip:'I do not know these numbers',m:'Thanks. Not knowing them is common, and it is the first thing worth fixing.'});
def('webopt',{t:'c',q:'Do you optimise your website regularly?',o:['Yes, every month','Sometimes','Rarely or never'],m:'Small, regular fixes to the site often beat bigger ad budgets.'});
def('webdrop',{t:'c',q:'Where is the biggest drop in your website journey?',o:['Landing / home page','Product page','Add to cart','Checkout','Payment','I do not know'],m:'We will start the website checklist at that step.'});
def('target',{t:'c',q:function(){return V.bt===0?'What do you want to achieve in 6 months?':'How many new clients or sales do you want each month?'},o:function(){return V.bt===0?['Grow revenue 2x','Grow revenue 3x','Grow revenue 5x','Just get profitable on ads']:['1–5','6–15','16–40','40+']},m:'Your growth numbers will be built toward this target.'});
def('goal',{t:'c',q:function(){return V.bt===0?'What is your goal for the first 6 months?':'What do you want from ads in the first 6 months?'},o:function(){return V.bt===0?['Get my first sales','Reach steady daily orders','Build a serious revenue brand','Not sure yet']:['Get my first leads','Get 10–20 booked calls or visits a month','Fill my capacity (clients or seats)','Not sure yet']},m:'A clear goal is what turns a budget into a plan.'});
def('cres',{t:'c',q:'What creative resources do you have?',o:['None yet','I shoot on my phone','A freelancer or in-house designer','A professional shoot or video team'],m:'Creative is the biggest lever in Meta ads. This shapes how we plan it.'});
def('wres',{t:'c',q:function(){return V.bt===0?'What does your website look like today?':'What do you have to capture leads today?'},o:function(){return V.bt===0?['No website yet','A basic site, not tested','A store that is live and working','A fully optimised store']:['No website or landing page','A basic website','Landing page(s) built for ads','A full funnel: page, form and follow-up']},m:'Traffic is wasted on a page that does not convert, so this matters early.'});
def('serious',{t:'c',q:'How soon do you want to start?',o:['This week','Within a month','Within 3 months','Just exploring'],m:'Thanks. We will tune the plan to your timeline.'});
def('funnel',{t:'c',q:function(){return V.ran===0?'Which funnel do you use to get leads?':'How do you plan to capture leads?'},o:function(){var a=['Meta lead form','Website lead form','WhatsApp lead','VSL (video sales letter)'];if(V.bt===2)a.push('Webinar or masterclass');if(V.ran===1)a.push('Not sure yet');return a},m:'The funnel decides your follow-up and what the ad should promise.'});
def('price',{t:'c',q:'What is the typical price of what you sell?',o:bandsPrice,m:'Price tells us how many leads you need to hit your target.'});
def('crm',{t:'c',q:function(){return V.ran===0?'Do you use a CRM to manage leads?':'Are you open to using a CRM?'},o:function(){return V.ran===0?['Yes, actively','Yes, but not well used','No']:['I already have one','Yes, open to it','Not sure','No']},m:'Leads that are not tracked in one place get lost. This shapes your follow-up plan.'});
def('qualify',{t:'c',q:'How do you qualify leads today?',o:['Phone call by my team','WhatsApp chat','Form questions only','I do not qualify them'],m:'Qualifying fast is the difference between cheap leads and real clients.'});
def('comps',{t:'m',q:function(){return V.bt===0?'Which competitor brands do you look up to?':'Which competitors do you look up to?'},ph:'One per line, up to 3. Names or website links.',m:'Great. We use these to find gaps in their positioning and ideas for your content.'});
var BR={
 'd2c-ran':['aov','revenue','budget','runner','challenge','creatives','ctypes','channels','tracking','repeat','breakeven','web','webopt','webdrop','target','comps'],
 'd2c-new':['aov','budget','goal','cres','wres','serious','comps'],
 'svc-ran':['funnel','price','crm','runner','budget','challenge','creatives','ctypes','tracking','qualify','target','comps'],
 'svc-new':['funnel','price','budget','goal','cres','wres','crm','serious','comps'],
 'coach-ran':['funnel','price','crm','runner','budget','challenge','creatives','ctypes','tracking','qualify','target','comps'],
 'coach-new':['funnel','price','budget','goal','cres','wres','crm','serious','comps']
};
function path(){if(V.bt==null||V.ran==null)return null;return ['d2c','svc','coach'][V.bt]+'-'+(V.ran===0?'ran':'new')}
function isD2C(){return V.bt===0}
function isRan(){return V.ran===0}
function order(){var a=['bt','cat'];if(V.bt===2)a.push('offer');a.push('site','market','ran');var p=path();return p?a.concat(BR[p]):a}
function lab(k){var q=Q[k];var o=typeof q.o==='function'?q.o():q.o;return V[k]==null||!o?'':o[V[k]]}
