'use strict';
// Every automated WhatsApp message and email, in one place.
// WhatsApp messages must be created as templates in Interakt with the exact name and body shown here, then approved by Meta.
// Variables {{1}}, {{2}} ... are filled in the order given by `vars`.

const FLOWS = {
  form: { title: 'Reached the form, did not get the score', stopsWhen: 'they submit the form, or opt out' },
  score: { title: 'Got the score, did not pay', stopsWhen: 'they pay, or opt out' },
  paid: { title: 'Paid, strategy unlocked', stopsWhen: 'sent once, immediately' },
  book: { title: 'Got the strategy, did not book a call', stopsWhen: 'they click Book a call, the team marks them booked, or they opt out' },
  call: { title: 'Had the call, did not go ahead', stopsWhen: 'the team marks them won or lost, or they opt out' },
};
const H = 3600 * 1000;

const STEPS = [
  // ---- 1. Reached the form, no score yet (immediate, 12h, 24h) ----
  { key: 'form_0', flow: 'form', afterH: 0, label: 'Immediately', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your Brand Growth answers are saved. One step left: confirm your details to see your score and what to fix first. Finish here: {{2}}', vars: (c) => [c.first, c.link] },
    email: { subject: '{{first}}, your growth score is one step away', preheader: 'Your answers are saved. Confirm your details to see your score.', paras: (c) => ['Hi ' + c.first + ',', 'Your Brand Growth answers are saved. One step is left: confirm your details and we will show your score and the first thing to fix.'], cta: (c) => ({ label: 'See my score', url: c.link }) } },
  { key: 'form_12', flow: 'form', afterH: 12, label: 'After 12 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your score for {{2}} is still waiting. It takes about 30 seconds to see where you stand: {{3}}', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Your score for {{brand}} is waiting', preheader: 'About 30 seconds to see where you stand.', paras: (c) => ['Hi ' + c.first + ',', 'Your score for ' + c.brand + ' is still waiting. It takes about 30 seconds to see where you stand and what to fix first.'], cta: (c) => ({ label: 'Get my score', url: c.link }) } },
  { key: 'form_24', flow: 'form', afterH: 24, label: 'After 24 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, a last reminder: your free Brand Growth score is saved for you. See where {{2}} stands today: {{3}}', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Last reminder: your free growth score is saved', preheader: 'Your answers are still saved.', paras: (c) => ['Hi ' + c.first + ',', 'This is our last reminder. Your answers for ' + c.brand + ' are still saved, and your score is free.', 'If you would rather not continue, no problem. You can stop these messages with the link below.'], cta: (c) => ({ label: 'See my score', url: c.link }) } },

  // ---- 2. Got the score, did not pay (immediate, 12h, 24h, 48h) ----
  { key: 'score_0', flow: 'score', afterH: 0, label: 'Immediately (after the score)', category: 'MARKETING', tplEnv: 'INTERAKT_TEMPLATE_LEAD', tpl: 'bg_score_ready',
    wa: { body: 'Hi {{1}}, your Brand Growth score is ready: {{2}}/100. Your 6-month strategy shows exactly what to fix first and how. Open it any time from the link on the page you just saw.', vars: (c) => [c.first, String(c.score)] },
    email: { subject: '{{first}}, your Brand Growth score: {{score}}/100', preheader: 'Your 6-month strategy shows what to fix first.', paras: (c) => ['Hi ' + c.first + ',', 'Your Brand Growth score for ' + c.brand + ' is <b>' + c.score + '/100</b>.', 'Your 6-month strategy turns that score into a plan: competition analysis, ad angles, content pillars, retention and a month-by-month roadmap.'], cta: (c) => ({ label: 'Unlock my 6-month strategy', url: c.link }) } },
  { key: 'score_12', flow: 'score', afterH: 12, label: 'After 12 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, you scored {{2}}/100. Your 6-month strategy names what to fix first and how to do it, step by step. Unlock it here: {{3}}', vars: (c) => [c.first, String(c.score), c.link] },
    email: { subject: 'You scored {{score}}/100. Here is what comes next', preheader: 'Your strategy names what to fix first.', paras: (c) => ['Hi ' + c.first + ',', 'You scored ' + c.score + '/100. The score tells you where you stand. The strategy tells you what to do about it, in order, for ' + c.brand + '.'], cta: (c) => ({ label: 'Unlock my strategy', url: c.link }) } },
  { key: 'score_24', flow: 'score', afterH: 24, label: 'After 24 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your strategy for {{2}} is ready to unlock. It names the fixes in order and gives a month-by-month plan. Unlock it here: {{3}}', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Your strategy for {{brand}} is ready to unlock', preheader: 'The fixes in order, and a month-by-month plan.', paras: (c) => ['Hi ' + c.first + ',', 'Your strategy for ' + c.brand + ' is built and waiting. It names the fixes in order and gives you a month-by-month plan for six months.', 'It takes a few minutes to read, and you can start on the first fix the same day.'], cta: (c) => ({ label: 'Unlock my strategy', url: c.link }) } },
  { key: 'score_48', flow: 'score', afterH: 48, label: 'After 48 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your saved plan for {{2}} is still available: competition analysis, ad angles, a retention plan and a 6-month roadmap. Unlock it here: {{3}} Questions? Just reply to this message.', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Your plan for {{brand}} is still saved', preheader: 'Competition analysis, ad angles, retention and a 6-month roadmap.', paras: (c) => ['Hi ' + c.first + ',', 'Your plan for ' + c.brand + ' is still saved. It includes a competition analysis, ad angles for your audience, content pillars, a retention plan and a 6-month roadmap.', 'If something is holding you back, reply to this email and tell us. A real person reads every reply.'], cta: (c) => ({ label: 'Unlock my plan', url: c.link }) } },

  // ---- 3. Paid: strategy link, immediately ----
  { key: 'paid_0', flow: 'paid', afterH: 0, label: 'Immediately (payment confirmed)', category: 'UTILITY', tplEnv: 'INTERAKT_TEMPLATE_PAID', tpl: 'bg_strategy_unlocked',
    wa: { body: 'Hi {{1}}, thank you. Your 6-month growth strategy is unlocked. Open it here any time: {{2}}', vars: (c) => [c.first, c.link] },
    email: { subject: 'Your 6-month growth strategy is ready, {{first}}', preheader: 'Open it any time from this email.', paras: (c) => ['Hi ' + c.first + ',', 'Thank you. Your 6-month growth strategy for ' + c.brand + ' is unlocked. Open it from the button below, on any device, any time.', 'When you have read it, you can book a free growth strategy call with an Emveto expert to go through it with your real numbers.'], cta: (c) => ({ label: 'Open my strategy', url: c.link }) } },

  // ---- 4. Got the strategy, did not book a call (12h, 24h, 48h) ----
  { key: 'book_12', flow: 'book', afterH: 12, label: 'After 12 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your 6-month strategy for {{2}} is ready. Want an expert to walk you through it? Book your free growth strategy call here: {{3}}', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Want an expert to walk you through your strategy?', preheader: 'Free growth strategy call with an Emveto expert.', paras: (c) => ['Hi ' + c.first + ',', 'Your strategy for ' + c.brand + ' is ready. The fastest way to use it is a free call with an Emveto expert, who goes through it with your real numbers.'], cta: (c) => ({ label: 'Book A Free Growth Strategy With An Expert', url: c.link }) } },
  { key: 'book_24', flow: 'book', afterH: 24, label: 'After 24 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, did you get a chance to read the strategy for {{2}}? A free 20-minute call with an expert turns it into a plan for your numbers. Book here: {{3}}', vars: (c) => [c.first, c.brand, c.link] },
    email: { subject: 'Did you get to read your strategy?', preheader: 'A free 20-minute call turns it into a plan for your numbers.', paras: (c) => ['Hi ' + c.first + ',', 'Did you get a chance to read the strategy for ' + c.brand + '? If you have questions, the free 20-minute call is the best place to ask them.', 'Reply to this email if you would like to talk first.'], cta: (c) => ({ label: 'Book my free call', url: c.link }) } },
  { key: 'book_48', flow: 'book', afterH: 48, label: 'After 48 hours', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, your limited-time offer (commit for 2 months, get the 3rd month free) ends in about {{3}} hours. Book your free growth strategy call to talk it through: {{2}}', vars: (c) => [c.first, c.link, String(c.hoursLeft)], needsDeadline: true },
    email: { subject: 'Your offer ends in about {{hoursLeft}} hours', preheader: 'Commit for 2 months, get the 3rd month free.', paras: (c) => ['Hi ' + c.first + ',', 'The limited-time offer in your strategy (commit for 2 months and get the 3rd month free) ends in about ' + c.hoursLeft + ' hours.', 'A free growth strategy call lets you decide with all your questions answered.'], cta: (c) => ({ label: 'Book A Free Growth Strategy With An Expert', url: c.link }) } },

  // ---- 5. Had the call, did not go ahead (6 follow-ups, to find the reason) ----
  { key: 'call_0', flow: 'call', afterH: 3, label: '3 hours after the call', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, thank you for your time today. To help us improve, what is the one thing that would make this a clear yes for {{2}}? Reply 1 Fee, 2 Timing, 3 Need to think, 4 Doing it in-house, 5 Something else.', vars: (c) => [c.first, c.brand] },
    email: { subject: 'Thank you, {{first}}. One quick question', preheader: 'What would make this a clear yes?', paras: (c) => ['Hi ' + c.first + ',', 'Thank you for your time on the call. One quick question, so we can be useful: what is the one thing that would make this a clear yes for ' + c.brand + '?', 'Just reply with a few words. It could be the fee, the timing, needing to think, doing it in-house, or something else.'] } },
  { key: 'call_1', flow: 'call', afterH: 24, label: 'Day 1', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, was everything from the call clear? If any part of the plan for {{2}} raised a doubt, tell me here and I will answer it honestly.', vars: (c) => [c.first, c.brand] },
    email: { subject: 'Was everything clear from our call?', preheader: 'If a part of the plan raised a doubt, tell us.', paras: (c) => ['Hi ' + c.first + ',', 'Was everything from the call clear? If any part of the plan for ' + c.brand + ' raised a doubt, tell us and we will answer it honestly.', 'We would rather hear a "no, because" than guess.'] } },
  { key: 'call_3', flow: 'call', afterH: 72, label: 'Day 3', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, if the full scope feels like too much right now, we can start with a smaller first step for {{2}} and build from there. Would that help? Reply YES and I will share the options.', vars: (c) => [c.first, c.brand] },
    email: { subject: 'A smaller first step, if that helps', preheader: 'We can start smaller and build from there.', paras: (c) => ['Hi ' + c.first + ',', 'Sometimes the full scope feels like too much at once. If that is the case for ' + c.brand + ', we can start with a smaller first step, prove it works, and build from there.', 'Reply to this email and I will share the options.'] } },
  { key: 'call_5', flow: 'call', afterH: 120, label: 'Day 5', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, a direct question so we do not waste your time: is it the fee, the timing, trust in the results, or something else? One line is enough, and it genuinely helps us.', vars: (c) => [c.first] },
    email: { subject: 'A direct question, {{first}}', preheader: 'Fee, timing, trust, or something else?', paras: (c) => ['Hi ' + c.first + ',', 'A direct question, so we do not waste your time: is it the fee, the timing, trust in the results, or something else?', 'One line is enough. Whatever the answer is, it helps us a lot.'] } },
  { key: 'call_8', flow: 'call', afterH: 192, label: 'Day 8', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, no pressure at all. If the timing is not right for {{2}}, would you like us to check back in a month? Reply LATER and I will, or tell me what would change your mind.', vars: (c) => [c.first, c.brand] },
    email: { subject: 'Should we check back later?', preheader: 'No pressure. Tell us what works for you.', paras: (c) => ['Hi ' + c.first + ',', 'No pressure at all. If the timing is not right for ' + c.brand + ', we can check back in a month instead.', 'Reply "later" and we will, or tell us what would change your mind.'] } },
  { key: 'call_12', flow: 'call', afterH: 288, label: 'Day 12 (final)', category: 'MARKETING',
    wa: { body: 'Hi {{1}}, I will close your file for now so I do not keep messaging you. If things change for {{2}}, your strategy link still works and you can reply here any time. Wishing you a strong quarter.', vars: (c) => [c.first, c.brand] },
    email: { subject: 'Closing the loop, {{first}}', preheader: 'Your strategy stays available. Reply any time.', paras: (c) => ['Hi ' + c.first + ',', 'I will close your file for now so we do not keep messaging you. Your strategy link still works, and you can reply here any time if things change for ' + c.brand + '.', 'Wishing you a strong quarter.'], cta: (c) => ({ label: 'Open my strategy', url: c.link }) } },
];

const BY_KEY = Object.fromEntries(STEPS.map((s) => [s.key, s]));
const fill = (t, c) => String(t).replace(/\{\{(\w+)\}\}/g, (_, k) => (c[k] == null ? '' : c[k]));
module.exports = { FLOWS, STEPS, BY_KEY, H, fill };
