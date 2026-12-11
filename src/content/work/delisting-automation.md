---
title: Dead-product delisting across 71+ accounts
short: Delisting automation
featured: true
order: 1
role: Owned the full implementation
when: Oct to Nov 2026
stat: "71+ accounts"
flow: [Flag, Check, Disable, Delete, Report]
outcome: Zero manual work.
plain: "When a product goes dead on Amazon, it must come off every marketplace, website and internal record. The listing team did this by hand across 71+ accounts, twice a month. Now it runs on its own, and it leaves a product up if another supplier still sells it."
summary: 'When a product dies on Amazon, it has to disappear from every marketplace, website and internal catalogue. The listing team did this by hand, twice a month, across 71+ accounts. Now one pipeline does it: a safety check, internal deactivation with a note, then a delete on each marketplace. Progress is saved per account, so re-runs are safe. The company announced it as "71 Accounts. Zero Manual Work."'
stack: [PHP, MySQL, Amazon SP-API, eBay API, Walmart API, OnBuy API, MercadoLibre API, Jenkins]
metrics:
  - { value: "71+", label: "accounts fully automated" }
  - { value: "59 to 71 h", label: "working hours saved a month (company estimate)" }
  - { value: "5", label: "marketplaces + websites covered" }
  - { value: "Award", label: "company-wide Ownership award, Nov 2026" }
diagram: [Dead product flagged, Safety check (other supplier?), Deactivate internally, Delete per marketplace, Retry per account, Summary mail + CSV]
card:
  title: "Dead products taken down everywhere"
  before: "By hand, twice a month"
  after: "Automatic, with a safety check"
  nums: [["71+", "accounts"], ["59–71 h", "saved a month"]]
tldr:
  - ["Built", "The whole flow: a supplier safety check, the internal switch-off, and deletes on 5 marketplaces."]
  - ["Result", "71+ accounts delist on their own. The company estimates 59 to 71 hours a month saved."]
  - ["Limit", "USA Sears stays manual, and delists per run cannot be counted yet."]
usedBy: "The listing team"
constraint: "Five marketplace APIs, each deleting differently"
context:
  in: ["Pricing tool: dead products", "Internal catalogue: other suppliers, checked live"]
  parts: ["Safety check", "Internal switch-off", "Delete per marketplace", "Progress per account"]
  out: ["Amazon, OnBuy, Walmart, MercadoLibre and eBay APIs", "Our websites and feeds, at quantity 0", "Summary email with a CSV"]
---

## The problem
Removing dead products was slow, manual work for the listing team.

When a product goes inactive or unavailable on Amazon India, it must come off everywhere. That means every marketplace, every website and every internal record. With 71+ accounts, the team downloaded the dead-product data and checked it on each marketplace and website. Then they removed listings one by one and updated internal records. They did this twice a month.

The company put this at 59 to 71 working hours a month (company estimate). It described the old routine as "nearly two full working weeks". The listing team raised the requirement, and I owned the full implementation.

## How it works
Each product has an Amazon ID (ASIN). Each listing has the seller's own stock code (SKU).

1. **Flag.** A pricing tool marks ASINs that are dead or invalid. The newest are handled first.
2. **Check another supplier first.** Before removing anything, the system checks our internal catalogue live. If another supplier still has the product active, it stays listed.
3. **Switch it off inside.** The product is set inactive, with quantity 0 and a note saying why. Quantity 0 then flows to our feeds and websites.
4. **Delete on each marketplace.** Amazon uses a bulk delete, then marks the product banned. OnBuy deletes by SKU, 1,000 per call. Walmart and MercadoLibre get a queued delete job. eBay deletes each SKU through its Inventory API.
5. **Save progress per account, then report.** An account is cleared only when its delete is confirmed. For Walmart and MercadoLibre, being queued counts. Each run sends one summary email with a CSV.

A dry run shows the whole plan without calling any marketplace.

### Why re-runs are safe
Running it twice gives the same result as running it once (idempotent). Three rules make that true:

- **"Not found" counts as done.** The product is already gone, so the account is cleared.
- **Errors keep the account on the list.** An auth or rate-limit error stops that account for this run. It retries next run.
- **Expired logins are skipped.** Accounts whose eBay login (OAuth token) has expired wait until someone re-authorises them.

## Decisions and trade-offs
The main goal was to never remove something we can still sell.

- **Check other suppliers live.** A product can be dead for one supplier and live for another. The check started in the India flow, and I extended it to the USA flow.
- **Look up our supplier IDs live, not from a fixed list.** A fixed list would go stale when a supplier is added. Then the safety check would quietly break.
- **One small contract for five different APIs.** Each marketplace deletes in its own way. Every one sits behind the same shape: SKU in, "done" or a reason out. So retry and reporting logic lives in one place.
- **Limit the queue.** MercadoLibre gets at most 3 pending delete jobs per account. Its step that maps SKUs to item IDs has a daily cap.
- **Scan once, not per account.** One account list per marketplace is fetched up front. The pending scan then runs once across all accounts.

The pipeline extends the older USA Amazon delist jobs. It now covers India, every other marketplace and the internal catalogue in one flow.

## What broke, and how I fixed it
One bug only showed up in production.

- **Worked locally, crashed in production.** Production runs an older PHP (5.6). It did not support one language feature I had used. I rewrote that part for 5.6, instead of assuming both setups matched.

## Known limits
Two gaps remain, and one number is not mine to verify.

- **USA Sears stays manual.** Its API limits do not allow this.
- **I cannot measure impact per run yet.** The table of flagged products holds about 34M rows. Counting delists on production would need a scan too large to run safely. My recommendation: a small per-run summary table, written by the job that already emails the CSV.
- **The hours are the company's estimate.** I do not know how they were measured.

## Result
71+ accounts now delist on their own.

The pipeline covers Amazon and non-book listings, our websites, the books business and the internal catalogue. The company put the saving at 59 to 71 working hours a month. Corporate Communications announced it company-wide in November 2026 as "71 Accounts. Zero Manual Work." It also earned an Ownership award.
