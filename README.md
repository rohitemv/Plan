# Brand Growth: live quiz funnel

Meta ad → quiz → free score → pay ₹499 including GST (Cashfree) → strategy deck unlocks → commercials → book a call.

## How it fits together
| Piece | Where | Job |
|---|---|---|
| Quiz + deck | `public/index.html` (built from `src/`) | Questions, score, rules-based deck, paywall |
| `api/lead` | Vercel function | Saves answers and contact (with consent), pushes to CRM, Meta `Lead`, Interakt message 1 |
| `api/create-order` | Vercel function | Creates a Cashfree order for ₹499 |
| `api/webhook-cashfree` | Vercel function | Checks Cashfree's signature, re-checks the order with Cashfree, marks paid once, sets the 72-hour deadline, sends Meta `Purchase`, writes the report |
| `api/report` | Vercel function | Returns the strategy data only when paid. Also confirms with Cashfree if the webhook is late |
| `api/intent` | Vercel function | Records "book a call" for sales |
| Supabase | `supabase/schema.sql` | One `leads` table. Only the server can read it |

Rebuild the page after editing `src/`: `python3 build.py`. Run the checks: `node test/run.js` (18 tests, all outside services faked).

## Go-live steps (you do these)
1. **Supabase:** create a project, run `supabase/schema.sql` in the SQL editor. Copy the project URL and the service role key.
2. **Vercel:** push this folder to a GitHub repo, import it in Vercel, and add the subdomain (for example `growth.yourdomain.com`) under Domains. Add the DNS record Vercel shows you.
3. **Environment variables:** enter every value from `.env.example` in Vercel → Settings → Environment Variables. Type them in yourself. Do not paste keys into chat or commit them.
4. **Cashfree test first:** in the Cashfree dashboard use Test mode keys (they start with `TEST_`), set `CASHFREE_ENV=sandbox`. Under Developers → Webhooks add `https://<your subdomain>/api/webhook-cashfree` for the payment success event, using webhook version 2023-08-01. Pay with a Cashfree test card. Check: the deck unlocks, a row turns `paid` in Supabase.
5. **Meta:** set `META_PIXEL_ID` and `META_CAPI_TOKEN`. Put a Test Event Code in `META_TEST_EVENT_CODE` while testing, then clear it. In Events Manager check that `Purchase` arrives from both browser and server, shown as one event (they share the order id).
6. **Interakt:** create two templates and get them approved: (a) lead: variables `{{1}}` name, `{{2}}` score. (b) paid: `{{1}}` name, `{{2}}` unlock link. Put their names in `INTERAKT_TEMPLATE_LEAD` and `INTERAKT_TEMPLATE_PAID`. Until then, WhatsApp messages are skipped, nothing breaks.
7. **CRM:** set `CRM_WEBHOOK_URL` (and `CRM_AUTH_HEADER` if needed) to any endpoint that accepts JSON. Once the real CRM API is confirmed, change `crmPush` in `lib/integrations.js`.
8. **Booking:** set `BOOKING_URL` to your calendar link.
9. **Production:** swap in the production Cashfree keys, set `CASHFREE_ENV=production`, add the production webhook URL in Cashfree, redeploy, then set `TEST_ORDER_AMOUNT=1` in Vercel, make one ₹1 payment yourself and check the deck unlocks, refund it in Cashfree, and **delete `TEST_ORDER_AMOUNT`** before running ads. If your Cashfree account has no test mode, this is your test.

## Before you spend on ads
- Cashfree will ask for a privacy policy, terms and a refund policy on the site. Add links in the page footer.
- GST invoices are not automatic. Cashfree takes the payment; issue invoices from your accounting tool until we connect one.
- The rules-based parts of the deck (score, budget, roadmap) are built in the browser. Someone technical could read them without paying. The valuable personalised parts (reading their site and competitors, concepts, message drafts) come from the server only after payment.
- The rate limiter is best effort on serverless. Add Vercel's firewall or Cloudflare in front when traffic grows.
- Rotate any key that was ever pasted in chat before using it for real.

## Known limits
- Competitor ad data is not collected. The deck links to Meta Ad Library and Google Ads Transparency instead.
- If a competitor's site cannot be read, the report says so rather than guessing.
- Interakt only sends approved templates, and Meta's WhatsApp pricing applies per message.

## Follow-ups, team inbox and contact checks (added Dec 2026)

**Run first:** the ALTER TABLE block at the bottom of `supabase/schema.sql` in the Supabase SQL editor, before deploying.

**Env vars (Vercel):** `RESEND_API_KEY`, `MAIL_FROM`, `TEAM_EMAIL`, `REPLY_TO`, `CRON_SECRET`, `ADMIN_KEY` (see `.env.example`). Verify the sending domain in Resend.

**Scheduler:** call `https://<site>/api/cron` every 5 minutes with header `Authorization: Bearer <CRON_SECRET>` (cron-job.org is free; Vercel Hobby cannot run it more often than daily).

**Flows** (all stop when the person pays / books / is marked won or lost / unsubscribes):
- form: partial lead (consent ticked, valid phone + email) gets a message at once, +12h, +24h
- score: scored, unpaid: at once, +12h, +24h, +48h
- paid: strategy link by WhatsApp + email at once
- book: paid, no booking click: +12h, +24h, +48h
- call: after `POST /api/stage` with `x-admin-key` and `{ "email": "...", "stage": "call_done" }`: 6 follow-ups over 12 days. Stages: call_done, booked, won, lost, unsub, clear.

WhatsApp texts go out only between 9am and 9pm in the recipient's time zone. The 17 WhatsApp templates are in `lib/messages.js` (name `bg_<key>`); create them in Interakt and get them approved.

**Contact checks:** `lib/contactcheck.js` (browser and server) and `lib/validate.js` (adds an MX lookup on the email domain). Tests: `node test/run.js`.

**Drop-off analytics:** run the "Quiz drop-off analytics" block at the end of `supabase/schema.sql` once. Then open `https://<site>/api/funnel?key=<ADMIN_KEY>` to see how many visitors reached each screen and where they leave. Data is anonymous (random session id + screen name).
