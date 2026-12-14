# Constant Grid: Website Changes

Every change to make on constantgrid.com, in priority order. Copy in quotes is draft text you can paste and adjust.

---

## 0. The decisions behind these changes

**Positioning:** Constant Grid is the technology partner for UK and Irish accounting firms. You specialise in who you serve (accounting firms), not what you build (automation only). You recommend and build whatever solves the problem: automations, client portals, websites that do work, dashboards and internal tools.

**Ideal customer (ICP):**
- Independent accounting and bookkeeping firms in the UK and Ireland
- 10–50 staff; the decision-maker is the managing partner or practice manager
- Already on cloud software (mainly Xero, some QuickBooks)
- Short of staff, turning work away or stretched in busy season, with a lot of manual work left

**Not for (for now):** the Big Four and large networks, solo practitioners, and US/Canada firms.

**What sets you apart:**
1. Accounting only, UK and Ireland first
2. Fast, low-risk start: a 2-day audit, credited or refunded
3. Reliability you can see: balance checks, retries, alerts, activity logs, human approval
4. Guarantees in writing: fixed price once scope is approved, acceptance fixes, 90-day warranty
5. No new platform to adopt: you connect the tools they already use
6. Available during UK working hours

---

## 1. Homepage

### 1.1 Headline and subheadline (replace current hero)

- [x] Replace "Make your operations work as one system" with:

> **The technology partner for UK and Irish accounting firms.**
> We find what's slowing your practice down, then build the fix: an automation, a client portal, a website or a custom tool. Built to run reliably, with checks and logs, so nothing fails silently.

- [x] Primary button: **Book a Practice Audit**
- [x] Secondary button: **See it working** (scrolls to the "see it working" section; swap in the Loom demo once recorded)

### 1.2 Narrow the industries

- [x] Remove real estate, law, e-commerce, software companies and clinics from the homepage (pages kept, nav/footer entries commented out, not deleted, per owner's note)
- [x] Added a line to the "who we work with" section: "We also work with other professional services firms. Get in touch."

### 1.3 Markets diagram

Push the other markets into the background, but don't delete them: occasional US or European enquiries can still become good projects, and the US is a planned second market.

- [x] Make **UK and Ireland** the main focus: labelled "Where we work" in the globe note
- [x] Turn **Europe and North America** into one small line under it:

> We also take on select projects in Europe and North America.

- [x] Removed the **other industries** grid from the homepage (replaced with the accounting-only ICP section)
- [ ] Revisit after 2–3 UK case studies, a security page and a QuickBooks version of the demo. That's when the US becomes an active second market (business decision, not a code change)

### 1.4 "See it working" section (new)

- [ ] Embed the Loom demo (bank statement → reconciled → Xero import, plus the failure case) — placeholder is live at `#watch` on the homepage with `data-yt`; swap in the real video once recorded
- [x] Caption:

> A bank statement going from PDF to a reconciled Xero import in seconds. Anything uncertain goes to a person for review. If the numbers don't balance, nothing is exported, and you're alerted.

### 1.5 "What we build" section (new, replaces automation-only wording)

- [x] Four cards, each with an accounting example (hours-saved estimates still to fill in once you have real numbers):

| What we build | Example for an accounting firm |
|---|---|
| **Workflow automations** | Bank statements to Xero, reconciled and reviewed. Automatic chasing for missing client documents. |
| **Client portals and onboarding** | New client fills in one form and uploads ID; the engagement letter, practice-software record and welcome email are created automatically. |
| **Websites that do work** | A quote calculator that qualifies leads and books calls straight into a partner's calendar. A secure upload page that feeds your workflows. |
| **Dashboards and internal tools** | One view of every client's outstanding documents, deadlines and workload, pulled from the tools you already use. |

- [x] Line under the cards:

> We don't push a tool. We recommend whatever fixes the problem, and we'll tell you when you don't need us.

### 1.6 "How we're different" section

- [x] Rewrite to five short points:

> - **Accounting only.** We know reconciliations, Xero, MTD and busy season.
> - **Live in about 14 days** for qualifying projects. No months of discovery.
> - **Built to be reliable.** Balance checks, retries, alerts and activity logs come as standard.
> - **A person approves anything sensitive.** Nothing reaches your books unchecked.
> - **Fixed price, in writing.** Plus a 90-day defect warranty after handover.

- [x] Keep the line "We're not an AI automation agency." It fits the new positioning even better.

### 1.7 Process section

- [x] Keep Discover → Map → Engineer → Deploy → Operate
- [x] Keep "You can stop after any step"
- [x] Rename step 1 to **Practice Audit** to match the pricing page

---

## 2. Proof

- [ ] Find one pilot client at a reduced price in exchange for a written case study and permission to name them
- [ ] Add a **Case study** page once it's done: the problem, what you built, hours saved per month, and a quote from the partner
- [ ] Put the strongest result on the homepage, under the hero
- [ ] Until then, the Loom demo is your proof

---

## 3. Pricing page (/rates.html)

- [x] **Show GBP by default** for UK and Irish visitors, with USD as the toggle option (currency toggle now defaults to GBP site-wide; no geo-detection, just a sensible default for the new positioning)
- [x] **Rename "Workflow Audit" to "Practice Audit."** Same price and terms, but the recommendation can now be an automation, a site, a portal or a tool
- [x] **Rename "Workflow Implementation" to "Build"**, covering one defined solution: a workflow, portal, website or internal tool
- [x] **Put the guarantees next to the prices**, not further down:
  - Audit refunded if no viable opportunity is found
  - Price fixed once scope is approved
  - Acceptance failures fixed at no extra charge
  - 90-day defect warranty
- [x] **Add a lighter monitoring tier** beside the full-service plan (Alerts Only, £199/mo) for firms comparing you with cheap "care" plans. Kept the full-service plan (£479/mo) as the complete option
- [x] **Add one cost comparison line**:

> A typical build costs less than a few months of an outsourced bookkeeper, and keeps working.

- [x] Keep the current prices. They sit mid-market (competitors charge about £1,500–£5,000 per workflow), and cutting them would weaken the reliability positioning

---

## 4. Security and data protection page (new)

- [x] Create **/security.html** and link it from the footer and the pricing page
- [x] Cover:
  - UK GDPR compliance and how you handle personal data
  - Data processing agreement (DPA) available on request
  - Where data is stored and processed (name the regions)
  - Who can access client data, and how access is controlled and logged
  - Client data is never used to train AI models
  - Least-privilege access to client systems; credentials stored securely
  - What happens to data when an engagement ends
- [x] Short intro line:

> Accounting firms hold sensitive client data. Here's exactly how we protect it.

---

## 5. FAQ (new section or page)

- [x] **"Why not just use ChatGPT for Accounting?"**
> It's a good tool for drafts and one-off questions. We build systems that have to run correctly every month without someone watching: balance checks that stop bad exports, audit logs and alerts. We can also bring ChatGPT or Claude into those systems where it helps.

- [x] **"Doesn't Dext or Xero's built-in AI already do this?"**
> They handle parts of it well, and we often build around them. What firms usually lack is the connection between tools, the checks, and someone accountable when something breaks.

- [x] **"Do you build websites?"**
> Yes, when a website is the right fix. We build sites that do work for your practice, like client onboarding, secure document upload and lead qualification, not brochure sites.

- [x] **"What if the audit finds nothing worth building?"**
> You get your audit fee back.

- [x] **"Where are you based?"**
> We work during UK business hours and serve firms across the UK and Ireland.

- [x] **"What happens after handover?"**
> A 90-day defect warranty, plus optional monitoring and maintenance.

(Added as a section on the homepage at `#faq`, replacing the old generic FAQ; linked from every page's footer.)

---

## 6. About / founder section (new)

- [x] Add a short founder section with your **name, photo and background** (photo is a placeholder slot — swap in `images/victor-ukeh.jpg` when ready, see the comment above `.founder__photo` in index.html)
- [x] Draft:

> Constant Grid is led by Victor Ukeh, an engineer who built systems at Moniepoint handling millions of payments a month. That's the standard we bring to accounting firms: if something can fail, you'll know before it costs you.

- [x] Link LinkedIn (already in the footer)

---

## 7. Contact page (/contact.html)

- [x] Show a **direct email address**, as well as the form (victorukeh@constantgrid.com)
- [x] Add a **calendar booking link** for a 15-minute intro call (calendly.com/victorukeh/30min — update to the real event link when ready; the Calendly username was already wired into console.js)
- [x] Add: "Available during UK working hours"
- [x] Say what happens next, e.g. "We reply within one working day."

---

## 8. Fractional Head of Technology page (later)

Add this once the core offer is bringing in clients.

- [ ] Page title: **Fractional Head of Technology for accounting firms**
- [ ] For: larger firms (roughly 30+ staff, multi-office, or growing through acquisition)
- [ ] Includes: tech strategy, tool selection, security and data governance, a set number of build hours per month, and attending partner meetings when needed
- [ ] Monthly retainer (UK market benchmark: about £500–£2,000/month)
- [ ] Transparency line:

> When we recommend our own build over an off-the-shelf tool, we'll say so and explain why.

---

## 9. Smaller fixes

- [x] Page titles and meta descriptions: mention "accounting firms", "UK" and "Ireland" (updated on index, rates, contact, services, work, security; left the paused industry pages and the generic code-rescue/checklist pages as they were)
- [ ] Update the LinkedIn profile headline to match the new positioning (not a code change — do this directly on LinkedIn)
- [x] Footer: link the Security and FAQ pages (Case study page doesn't exist yet — add its footer link once section 2 is done)
- [x] Check that every "Book an Operations Audit" button now says "Book a Practice Audit"

---

## Order of work

| Week | Changes |
|---|---|
| 1 | Homepage hero, narrow industries, "What we build", founder section, contact fixes |
| 2 | Pricing page changes, security page, FAQ |
| 3 | Embed the Loom demo once it's recorded |
| Later | Case study (after the pilot), Fractional Head of Technology page |
