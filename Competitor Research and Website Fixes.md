# Competitor Research, Website Fixes and Offer Review

Prepared for Victor Ukeh. Based on victorukeh.com (home, rates, work and contact pages), Fiverr data, and public web research.

## 0. A correction first

Earlier I told you the site lists no formal guarantee. That was wrong. The rates page does have guarantees:
- Fixes in a Rescue Sprint are covered free for 30 days (90 days for founding clients).
- The founding offer has clients paying nothing until they verify the work.

So your offer is stronger than I first described. The problem is that this offer is buried behind a banner link while the page leads with a $249 paid Health Check. Most of the fixes below are about moving your best offer to the front.

---

## 1. Competitor research

### 1a. What the market looks like (price bands)

| Seller type | Typical price | Notes |
|---|---|---|
| Fiverr "fix my vibe-coded app" gigs | $50 / $150 / $400 packages (one seller's tiers: quick fix, security audit and refactor, full production hardening) | Crowded. Some sellers state plainly that they cannot guarantee production-ready results. |
| Upwork and Fiverr audit-only sellers | Written report, then fixes quoted separately | Freelancer.com bids ranged from $20 to roughly EUR 250 |
| Agencies with rescue offers | Quote-based | Intellectsoft, CodeClouds, Pragmatic Coders, Cleveroad (fixed-scope audit with read-only repo access), Draftbit (rescues scoped at 2 to 6 weeks) |
| Productized startups | Fixed price upfront | FixBrokenApp (AI-built app rescue). Fixed price is the thing buyers praise. |
| Fractional CTOs | $1,500/week, $3,500/month, $6,000/month, $5k to $15k/month, $25.5k+/month for firm teams | Strategy plus some building |
| Unlimited-request dev subscriptions | About $1,999 to $2,399/month | Mostly design and front end |
| Nigerian freelancers on Upwork | $20 to $45/hour | Nigerians sit at the low end of Upwork rates |

### 1b. African sellers selling to US and global clients (Fiverr)

| Seller | Country | Rating | Orders | Reviews | Relevant skills |
|---|---|---|---|---|---|
| potato707 (Botcrafters) | Egypt | 5.0 | 91 | 51 | Stripe, webhooks, backend bug fixing, auth, performance optimization, Docker |
| obioraigboanusi | Nigeria | 4.9 | 88 | 65 | Node.js, API work, bug fixing |
| johndag_addy | Ghana | 5.0 | 22 | 21 | AI agents, Lovable, Supabase, Next.js |
| akin_d | Nigeria | 5.0 | 12 | 7 | Lovable, landing pages, automation |
| heritage_jj | Nigeria | 5.0 | 5 | 4 | Lovable, Supabase, SaaS apps |

potato707 is the closest to what you do (payments, webhooks, auth, performance). None of these sellers publish revenue. Order and review counts are the only public signal.

Upwork profiles of Nigerian backend engineers show $28 to $40 per hour with lifetime earnings from $40K+ to $200K+. The median senior developer in Nigeria on Lemon.io is $33 per hour. One Nigerian Upwork freelancer reports that some clients stop replying once they learn he is Nigerian, and that he works around it by adjusting his rates on later jobs.

### 1c. Evidence on earnings

- A self-reported Product Hunt post says QuickLaunch made $120k+ in 2025 fixing apps built with Cursor, Lovable and v0. Treat this as unverified.
- A Reddit user is reported to make a full-time living fixing vibe-coded apps. He says about 70% of what he fixes is stuff the founder could have checked in an afternoon. That is a strong argument for a free checklist or teardown as your lead offer.
- Productized services: a Starter Story dataset of 49 case studies shows a median of $40K/month (self-reported, skewed toward winners). A verified TrustMRR listing shows an "unlimited requests" product studio at about $7.9k in 30 days. Draftss reported $40K/month in 2020.
- I found no verified revenue figures for individual Fiverr or Upwork rescue sellers.

### 1d. Cold emails these sellers send

I did not find any actual cold emails sent by vibe-code rescue sellers. What I found is guidance on what works:
- A relevant first line, under about 80 words, one ask and a soft call to action.
- Generic pain points with nothing specific to the lead get ignored.
- The strongest pattern for developers is the "I noticed" audit email: find one small, specific issue on their product and offer a quick fix.
- Most failing cold emails lead with the sender's resume, make vague promises, and ask for a call too early.

Your current sequences already follow this pattern.

### 1e. Your offer against theirs

| | Victor | Most competitors |
|---|---|---|
| Entry price | Free call, $249 Health Check (founding four: free) | $50 to $400 fixed gigs, or free for agency audits |
| Fix price | Rescue Sprint from $2,500, fixed scope | Fiverr $150 to $400. Agencies quote. |
| Ongoing | $499, $999, $1,999 per month with response times | Rare. Fractional CTOs charge far more. |
| New builds | From $7,500, 3 to 6 weeks | Subscriptions at about $2k/month, fractional CTOs, agencies |
| Guarantee | 30-day warranty on sprint fixes, 90 days for founding clients, pay nothing until verified (founding four) | Many state no guarantee |
| Proof | No testimonials, honest about it. Four unsourced metrics. | Reviews on marketplaces |

Where you are stronger: a real warranty, fixed scope, published response times, specific failure modes (double charges, lost jobs, exhausted connection pools).
Where you are weaker: no reviews, no named clients, no sample deliverable, and prices far above the Nigerian and marketplace norm without proof to justify them.

---

## 2. Website fixes, page by page

Copy below is written for you to paste. Anything marked DECISION is a term you need to confirm you will honor.

### 2a. Home page

**Hero headline.** Keep: "You found traction. Now it has to hold."

**Hero subhead.** Replace the sentence that talks about the first hundred versus the first thousand customers (keep it as supporting text lower down) with:

> Slow pages. Timeouts. Double charges. Jobs that fail without telling anyone. I find what is breaking your app and fix it, whether it was built last month or five years ago. I also build new products.

**Hero buttons.**
- Primary: **Get a free Health Check** (links to the founding offer)
- Secondary: **See what it costs**

**Tool logos row (Lovable, Cursor, Replit, v0, Bolt, Claude Code).** Remove it, or replace it with a single line:

> Built in Lovable, Cursor or Replit, or written by hand. The problems are the same.

**The sentence in the hero that talks about a generator writing the code.** Replace with:

> The parts that fail under real volume are the same three: payments, background jobs and the database.

**Top banner.** Replace with:

> Four free Health Checks this month. You pay nothing until you have verified the work.

**New "Start here" block (add directly under the hero).**

> **Tell me what is breaking. Pay only when it is fixed.**
>
> Send me the symptom. Within 48 hours you get a written, prioritised list of what is wrong and what it would take to fix it, free. If you want me to fix it, I quote a fixed price up front, we agree written acceptance criteria, and you pay after you have checked the work against them. Every fix carries a 30-day warranty.
>
> [Get my free Health Check]

DECISION: this makes "pay after you verify" the standard, not just the founding-four terms. Your current terms are a 50/50 split for sprints. Only publish this if you accept it. Cap how many free checks you do per month so it stays sustainable.

**"The problem" section.** Add two non-AI examples next to the AI ones: "a checkout that times out under load", "a dashboard that takes eight seconds to load".

**Five-boxes diagram.** Keep. It is your strongest section because it is concrete. Add one line under it:

> These three failures cost real money. They are also the three I check first.

**"Cost of keeping it" section (the one with the AI-stack line items).** Reword the labels so they do not assume an AI stack. For example "What your app costs to run" versus "What it costs to keep it reliable".

**New builds.** Currently buried in a FAQ. Add its own section:

> **New products**
>
> I build first versions of products: auth, payments, data and APIs. Fixed scope and price, from $7,500, 3 to 6 weeks. Start with a free one-page build plan that covers what to build first, how long it takes and what it costs. You pay nothing unless you decide to go ahead.

DECISION: confirm you will do the free build plan.

**FAQ "Will you judge me for the code?"** Replace the line about generated code having predictable weak points with:

> No. Almost every codebase has weak points once real users arrive. I will tell you what I found, not what you should be embarrassed about.

**New FAQ: "What if you are unavailable?"** Buyers of on-call support from one person will ask this. Suggested answer:

> I work alone, so I plan for it. Every engagement includes a runbook, so a second engineer can pick up where I stopped. If I am away, I tell you in advance and name when I am back.

DECISION: confirm this is how you would handle it.

### 2b. Rates page

1. **Lead with one entry point.** The page now shows about nine price points. Put the free Health Check first, then Rescue Sprint, then monthly plans, then new builds. Move hourly and rush rates to the bottom.
2. **Fix the $249 credit wording.** The current wording does not say whether the $249 is refunded if the client buys nothing. Replace with:

   > The $249 is credited in full toward any sprint or plan within 60 days. If you do not continue, it is not refunded, and the report is yours to keep.

   DECISION: pick the rule you actually want, then state it plainly.
3. **Put the warranty in one place.** One box: "30-day warranty on every fix. Founding clients get 90 days."
4. **State response hours in the buyer's time zone.** Response times are measured in UK business hours, which confuses US buyers. Say: "Business hours means 9am to 5pm in your time zone (US Eastern or UK)." DECISION: confirm you can honor this.
5. **Cancellation.** Say what happens: "Cancel any time with 14 days' notice. You are billed through the end of the notice period." DECISION: confirm.
6. **Hours rule.** Replace "hours are a budget, not a stopwatch" with: "If a fix will use more than your plan hours, I tell you before I go over. Extra hours are $150 an hour and only with your approval."
7. **Dispute step for the verify-then-pay offer.** One line: "If we disagree on whether something is fixed, we compare it to the written acceptance criteria. If the criteria are met, you pay. If not, I keep working or you owe nothing."
8. **Currency.** Say once: "Invoiced in USD."
9. **Founding offer urgency.** "Then these numbers go away" reads as pressure. Replace with a plain counter: "Founding spots left: 4 of 4."
10. **Tone.** The page leans on "not X, Y" contrasts, which sound salesy. Cut about half of them.

### 2c. Contact page

- Replace the "Book the call" link (it currently jumps to the same page, with no calendar) with a real scheduler. Cal.com has a free plan.
- Replace the mailto-only brief with a form that submits to you. Fields: what is breaking, link to the app or repo, how urgent.
- Reply promise: "Within one business day. If your app is down, put DOWN in the subject and I reply the same day." Two business days contradicts a site that sells fast response.
- Use a business email such as `victor@victorukeh.com`. The page shows a personal Gmail, which also hurts deliverability when you send outreach.

### 2d. Work page (track record)

Keep the opening line saying you have no testimonials and will not invent any. It builds trust. Then fix the following:

1. **Add dates** to each role and project on the page, not only in the CV.
2. **Give each metric a method.** For example: "About 10M payment events a month, measured over 12 months at [type of company], shared with the employer's permission." DECISION: check that your employment terms and any NDA allow you to cite these numbers, and that they are accurate.
3. **Label the latency figure honestly.** It currently reads as a target. If you have measured data, say "p95 under 250 ms, measured over X". If not, keep it labeled as a target.
4. **Define or remove "0 fraud cases".** Without a definition it reads as a claim nobody can check.
5. **Add screenshots or short case summaries** for SoldOut and the Moniepoint products. The page currently says screenshots are coming soon.
6. **Publish a sample Health Check report** (redacted or built on an open-source repo). With no testimonials, a real sample deliverable is the best proof you can show.
7. **Move your eight-step repo review checklist** higher on the page.
8. **Ask your first founding clients for a testimonial** as part of the deal. Make that an explicit step in the founding offer.

---

## 3. Problems with the offer as it stands

1. **Your best offer is hidden.** The founding offer (free check, pay nothing until verified) sits behind a banner. The hero leads with a paid $249 check and a call.
2. **Too many options for a cold visitor.** A free call, a $249 check, a $2,500 sprint, three monthly plans, an hourly rate, rush pricing and a $7,500 build. A cold lead needs one obvious first step.
3. **The founding offer ends after four spots.** Then your free entry point disappears. You need an evergreen low-risk entry, such as a capped free teardown.
4. **The $249 wording is unclear on refunds.**
5. **Prices are far above the marketplace norm with little proof.** Fiverr rescue gigs run $50 to $400 and Nigerian freelancers on Upwork $20 to $45 an hour, against your $2,500 sprint, $150 hourly extra and $7,500 builds. That can work, but only with proof, which is why the sample report, dated metrics and founding-client testimonials matter so much.
6. **Metrics have no method, period or source.** A buyer cannot check them. They may also touch confidentiality with past employers.
7. **Response times use UK business hours** while you sell to US buyers, and the contact page promises two business days.
8. **Friction in booking.** No real scheduler, and a mailto brief that fails without a mail app.
9. **Personal Gmail** on a business site, also used for sending outreach.
10. **One-person risk is unaddressed.** On-call buyers will ask who covers when you are asleep or away.
11. **AI-only framing** narrows who sees themselves in the page.
12. **New builds are buried** in a FAQ, and a $7,500 starting price has no bridge for a founder who is not ready to commit.
13. **Salesy tone** from repeated "not X, Y" lines.
14. **Location bias.** Some buyers discount African sellers. Counter it on the page: state your time-zone overlap, invoice in USD, offer contracts and acceptance criteria in writing, and lead with the warranty.

What is already good: concrete failure modes, fixed scope, a real warranty, published response times, and the honest "no testimonials yet" line.

---

## 4. Suggested cold-email change

Once the website leads with the free Health Check, the fix email can say so directly:

> Hi {{first_name}},
>
> {one real observation, e.g. "the dashboard took about 8 seconds to load"}
>
> I'm doing four free Health Checks this month: a written, prioritised list of what is slowing or breaking an app. If you want it fixed, I quote a fixed price and you pay after you've checked the work.
>
> Are you the right person to send it to, or can you point me to whoever handles it?
>
> Victor

Only send this version when the website says the same thing, so the email and the site match.

---

## Sources

- https://victorukeh.com/ (home, rates.html, work.html, contact.html)
- Fiverr marketplace data via the Fiverr connector
- https://www.upwork.com/hire/flask-developers/ng/ and related Upwork Nigeria pages
- https://lemon.io/rate-calculator/nigeria/
- https://businessday.ng/?p=833283
- https://techpoint.africa/feature/emmanuel-omene-upwork-freelancer/
- https://www.producthunt.com/p/self-promotion/how-quicklaunch-made-120k-fixing-vibe-coded-apps-in-2025
- https://www.skool.com/thisaitooldoesthat-8281/the-vibe-coding-rescue-economy-exists-for-one-reason
- https://www.starterstory.com/data/productized-services?icp=7865
- https://trustmrr.com/founder/iammiloai
- https://cut-the-saas.com/guides/cold-email-templates
- https://www.lemlist.com/blog/how-to-sell-web-and-app-dev-services
- https://www.cleveroad.com/vibe-coding-rescue-services/
- https://draftbit.com/faq/can-experts-fix-a-broken-ai-generated-app
