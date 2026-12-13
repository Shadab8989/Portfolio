---
title: Marketplace listing and B2B integrations
short: Marketplace integrations
featured: false
order: 5
role: Primary developer on the integrations
when: Sep 2024 to Nov 2025
stat: "13.4K+ listing jobs"
flow: [Upload, Queue, List, Poll, Update]
outcome: Ten countries, one update.
plain: "The company sells on many marketplaces, and every listing needs the right price and stock. I automated listing and price updates for OnBuy across 10 countries, product sourcing from Walmart, and a partner's warehouse link. Updates that used to wait on manual file uploads now go out through the marketplace's own system."
summary: "Listing, price and stock automation across OnBuy's 10 countries and Walmart sourcing. Plus a B2B integration (inventory, orders, invoices, webhooks) spanning four internal apps."
stack: [PHP, MySQL, OnBuy API, Walmart API, Increff API, Webhooks]
metrics:
  - { value: "13.4K+", label: "OnBuy listing jobs" }
  - { value: "25K+", label: "B2B orders processed" }
  - { value: "~100%", label: "sales lift in Europe (per manager)" }
  - { value: "~10", label: "headcount of manual work saved" }
card:
  title: "Listings synced across 10 countries"
  before: "File uploads, manual listing"
  after: "Direct API updates"
  nums: [["13.4K+", "listing jobs"], ["25K+", "B2B orders"]]
tldr:
  - ["Built", "OnBuy listing and pricing, Walmart sourcing, and a B2B warehouse link."]
  - ["Result", "13.4K+ OnBuy listing jobs and 25K+ B2B orders processed."]
  - ["Limit", "The sales lift is my manager’s figure; I did not measure it."]
constraint: "10 countries and 90 currencies"
---

## The problem
Listing products and keeping prices right was slow, manual work.

Price and stock updates for the OnBuy marketplace went through file uploads that caused delays. Listings were made by hand. We also needed product data from Walmart. And a B2B partner's warehouse system had to talk to four of our apps.

## How it works
Each piece now talks to the other system's API directly.

1. **List on OnBuy.** Each listing goes through upload, queue, listing in chunks by OnBuy's product code (OPC), then status checks. Later it can be updated, deleted or banned.
2. **Update price and stock across 10 countries.** Price and quantity updates (PnQ) go out through the API.
3. **Apply pricing rules.** Carriers are excluded by real weight and by size-based weight (dimensional weight). Handling time, seller minimum and maximum prices, and European decimal commas are handled too. A small markup on currency rates (FX buffer) covers 90 currencies, averaging 1.07%.
4. **Source from Walmart.** The Walmart sourcing API gives categories, products and details. Price and stock go in batches of 100.
5. **Connect the B2B warehouse (Increff).** Across four apps: stock per warehouse (counting only quality-checked units), outgoing B2B orders, cancellations, shipping labels and invoices to S3. Daily and skipped-order reports show what happened.

The partner's messages arrive at a webhook (a web address their system calls when something changes). It checks who is calling and logs every call. I later reused it for the Noon marketplace.

## Decisions and trade-offs
Most choices were about not stopping, and not doing anything twice.

- **Fall back instead of stopping.** When a pricing API ran out of quota, the job tried other accounts instead of failing.
- **Guard against double orders.** Duplicate and parent purchase-order checks stop the same order going in twice.
- **Let pricing switch carriers.** Carrier-wise weight limits brought inactive inventory back to life (+2 to 3% sales).

## Result
13.4K+ OnBuy listing jobs and 25K+ B2B orders processed.

My manager credited the OnBuy work with lifting sales ~100% in Europe and ~20% in the UK (per manager). The OnBuy listing and Walmart sourcing automation saved about ten people's worth of manual work. I also made key system changes for a partner's global go-live.
