# Constant Grid website updates

**Site:** https://constantgrid.com
**Date:** 17 December 2026
**Compared with:** copies of the home, pricing and security pages retrieved on 16 December 2026. Services, Solutions, Work, About and Contact still need a read-through for the same wording.

**Main change:** the site sells reconciliation. It now needs to sell three things together: **reconciliation, settlements and security**, to companies of 1 to 50 people that move money for others.

---

## 1. Decide first

These terms differ between the live site and the new offer. The copy below uses the "Used here" column.

| Term | Live site | New offer | Used here |
|---|---|---|---|
| Operate commitment | Monthly, cancel with 14 days' notice | 3-month minimum | 3-month minimum, then 14 days' notice |
| After a Build | 90-day defect warranty | 30 days of support | Both: 30 days of support and the 90-day defect warranty |
| Health Check fee | $1,500, credited in full to a Build | From $1,500 | From $1,500, still credited to a Build |
| Code ownership | Client owns agreed deliverables. Constant Grid keeps its existing reusable tools | "You own the code" | "You own the code we build for you", with the live exception kept in the small print |
| Founding offer | Free for the first 3 clients this quarter | Free for the first 3, in exchange for a reference call and case study | New offer, with no quarter, because this quarter ends on 31 December |

Do not change the terms for anyone who has already agreed to the old ones.

---

## 2. Home page

### Page order

1. Announcement bar
2. Hero
3. Demo
4. Problem
5. Who it's for
6. What we do: reconciliation, settlements, security
7. How it works, with prices
8. Why Constant Grid
9. FAQ
10. Founder
11. Closing call to action
12. Footer

### Announcement bar

> First 3 Health Checks free, in exchange for a reference call and an anonymised case study.
> **[Claim a slot]**

Remove the bar, and every other mention of the free offer, once the three places are taken.

### Hero

**Headline**
> Your payments, ledger and bank don't agree. We find out why in one week.

**Subheading**
> We handle reconciliation, settlements and payment security for companies of 1 to 50 people that move money.

**Main button:** Book a Health Check (contact page, or a booking link once there is one)
**Second button:** Run the live demo (scrolls to the demo)

**Line under the buttons**
> Read-only access · Fixed price · Refunded if we find nothing

### Demo

**Heading**
> Run it yourself.

**Move this above the demo**
> Synthetic data, generated in your browser. Real engagements run read-only.

**Changes**
- Run the demo automatically when it scrolls into view, so visitors see results and not an empty table.
- Respect the visitor's reduced-motion setting, and keep the "Run again" button.
- Make sure the exceptions table shows 5 to 8 rows, including at least one late settlement.
- Label the date range "Sample period".
- If one feed has far fewer records than the others, explain it: "The bank feed has daily summary lines, so it has fewer records."
- Check that "Download report" and "View the full reconciliation report" both open something.

**Example rows**

| Exception | Amount | Why |
|---|---|---|
| Settlement fee not posted | $12.40 | Provider deducted a fee the ledger doesn't show |
| Refund without original | $89.00 | Refund has no matching payment |
| Batch payout | $4,310.00 | 14 ledger entries paid as 1 bank line |
| Late settlement | $1,920.00 | Expected yesterday, not in the bank yet |
| Duplicate posting | $240.00 | Same payment recorded twice |

### Problem

Keep "Growth breaks reconciliation first." and the worked example. Replace the pain points with:

> - **Numbers don't match.** Your provider, ledger and bank each show a different total.
> - **Settlements are late or short.** Money arrives in batches with fees already taken out.
> - **Refunds don't line up.** Reversals don't match the original payment.
> - **Payouts are exposed.** Nobody can quickly show who can change or approve one.

### Who it's for

**Heading**
> Built for teams that move money.

**Intro**
> You have 1 to 50 people, several providers or banks, and no payments team.

**Show in this order**
1. **Cross-border payments and remittance.** Several currencies, rails and bank partners.
2. **Marketplaces and payout platforms.** You pay sellers, drivers, hosts or creators.
3. **Neobanks and card programmes.** You answer to a sponsor bank.
4. **Lending and BNPL.** You disburse loans and collect repayments.
5. **Teams with a tool nobody runs.** Your exceptions queue keeps growing.

**Add below**
> Only one provider and a spreadsheet that still works? You probably don't need us yet.

### What we do

Replace "What we build" with:

> **Reconciliation**
> We match your provider, ledger and bank records, explain every difference and clear the exceptions.
>
> **Settlements**
> We track what should have arrived, what did, and what is late, short or missing.
>
> **Security**
> We review and tighten the controls around your money: access, API keys, webhooks, payout approvals and audit logs.

**Add in smaller text**
> Our security work covers controls around moving money. It is not penetration testing, and it is not PCI DSS or SOC 2 certification.

Move wallets, split payments and other money features to the Services page.

### How it works

**Heading**
> Start small. Fix what matters.

| Step | What you get | Price |
|---|---|---|
| **Health Check**, 1 week | A written report on what doesn't match, what hasn't settled and where payouts are exposed. Includes a prioritised fix list and a 30-minute walkthrough. | From $1,500. Refunded if we find nothing |
| **Build**, 2 to 4 weeks | Automated matching, settlement alerts, payout approvals and audit logs on your systems. Includes a runbook and handover. | From $5,000, fixed price |
| **Operate**, monthly | We monitor, investigate exceptions, chase late settlements and check access. Includes a monthly report and quarterly review. | From $600 a month, 3-month minimum |

**Add below**
> You keep every decision: write-offs, approvals and final sign-off stay with you.

### Why Constant Grid

> **Payments engineers.** Our founder built and ran reconciliation pipelines that handled about 1M tasks a day at a leading African fintech.
>
> **You own the code we build for you.** It lives in your repo, on your infrastructure, with a runbook. There's no subscription to cancel.
>
> **Fixed scope, fixed price.** You approve both before work starts.

This replaces the separate "~1M / day" stat, so the claim appears once here and once in the founder section.

Keep the four principles in "Built the way money should be handled." They support the security message.

### FAQ

Keep the current answers on write access and on data handling. Change or add these:

**Which providers do you work with?**
> Any provider with a settlement file or a read-only API. That includes Stripe, Adyen, PayPal, GoCardless and sponsor banks. If we can't connect to yours, we'll tell you before you pay.

**What if the Health Check finds nothing?**
> You get that in writing, and we refund a paid Health Check in full.

**What does security include?**
> Who can access your payment systems, how API keys and webhooks are protected, how payouts are approved, and what gets logged. It doesn't include penetration testing or PCI DSS or SOC 2 certification.

**Can you move our money?**
> No. The Health Check is read-only. In later work, you approve every movement of money.

**Can we give you files instead of access?**
> Yes. Exported files are enough for a Health Check.

### Founder

> **Founded by Victor Ukeh.**
> I'm a payments engineer. I built and ran money-movement systems at a leading African fintech, including reconciliation pipelines that handled about 1M tasks a day. I started Constant Grid to bring that discipline to small teams that can't hire for it full time.
>
> **[Book a 20-minute intro]** · **[LinkedIn]**

Add a clear photo.

### Closing call to action

> **Find out what's not matching.**
> One week. Read-only. Fixed price. Refunded if we find nothing.
> **[Book a Health Check]**

### Location line

> Based in Lagos. Working with companies in the US, UK and EU. Invoices in USD, GBP or EUR.

---

## 3. Pricing page

### Opening

> **Simple, fixed pricing.**
> Every step covers reconciliation, settlements and security. Start with a Health Check, then decide.

### Health Check

> **From $1,500. One week, read-only.**
> - What doesn't match, and why
> - What is late, short or missing
> - Who can access and approve payouts
> - Money at risk, and a prioritised fix list
> - Written report and a 30-minute walkthrough
>
> Refunded in full if we find nothing worth fixing. Credited in full if you go on to a Build.
> Free for our first 3 clients, in exchange for a reference call and an anonymised case study.

Add for the free places, so the offers don't overlap:
> The refund and the Build credit apply to paid Health Checks only.

### Build

> **From $5,000. Two to four weeks, fixed price.**
> - Automated matching and an exceptions queue
> - Alerts for late or missing settlements
> - Payout approvals, access limits and audit logs
> - Code in your repo, runbook and handover
> - 30 days of support and a 90-day defect warranty

### Operate

> **From $600 a month. Three-month minimum.**
> - Daily monitoring and alerts
> - Exceptions investigated and escalated
> - Late settlements tracked and chased
> - Regular access and payout-approval checks
> - Monthly report and quarterly review

Update the cancellation text to match:
> After the first three months, cancel with 14 days' notice before your next billing date.

### Other pricing changes

- Move "Fractional payments engineering lead" and "Money features" below the three main steps, under "Other work, quoted separately".
- Keep the ownership, scope, acceptance and hosting terms in the small print.

---

## 4. Security page

The page explains how client data is protected. Keep all of that. Add a section at the top so visitors can tell the service and the data policy apart:

> **Looking for our security service?**
> We review access, API keys, webhooks, payout approvals and audit logs as part of every Health Check. **[See how it works]**
>
> This page explains how we protect your data while we do it.

Add one honest line on certification:
> Constant Grid does not currently hold SOC 2, ISO 27001 or PCI DSS certification. We work from read-only access or exported files, and we do not store card numbers.

Confirm this line is accurate before publishing.

---

## 5. Navigation and footer

- Change the header button to **Book a Health Check**.
- Add **Security** to the top navigation. It is only in the footer now.
- Add a **Terms** page and link it next to Privacy.
- Check that `support@constantgrid.com`, or whichever address the site shows, can receive email. An earlier lookup found no mail records for the domain.

---

## 6. Page titles and descriptions

| Page | Title | Description |
|---|---|---|
| Home | Constant Grid: reconciliation, settlements and payment security | Find out what doesn't match, what hasn't settled and where your payouts are exposed. One week, read-only, fixed price. |
| Pricing | Pricing: Constant Grid | Health Check from $1,500, Build from $5,000, Operate from $600 a month. |
| Security | How we protect your data: Constant Grid | Read-only access, no card numbers stored, NDA by default, and access removed when the work ends. |

---

## 7. Do not publish unless it is true

- "We've reconciled files from Stripe, Adyen, sponsor banks and stablecoin rails in production." Name only the ones you have worked with.
- Any US client, client logo or case study. There are none yet.
- The name of your former employer, until you have checked your contract.
- "AI reconciliation" as a selling point.
- A download button for the sample report before the PDF exists.

---

## 8. Checklist

### First: wording
- [ ] Settle the terms in section 1
- [ ] Update the announcement bar
- [ ] Replace the headline, subheading and hero buttons
- [ ] Add reconciliation, settlements and security as the three services
- [ ] Add the security scope line
- [ ] Update the pricing page and its small print together
- [ ] Update the FAQ
- [ ] Apply the same wording to Services, Solutions, Work, About and Contact

### Next: layout and features
- [ ] Put the demo directly under the hero and run it automatically
- [ ] Fill the exceptions table
- [ ] Add prices to "How it works"
- [ ] Expand the founder section with a photo and booking link
- [ ] Add Security to the top navigation, and add a Terms page
- [ ] Test every button on a phone

### After the first clients
- [ ] Add an anonymised case study with real numbers
- [ ] Remove the founding offer once three places are taken
- [ ] Add a client quote, with permission
