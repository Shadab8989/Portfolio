---
title: Order operations, refunds and audits
short: Order operations
featured: false
order: 8
role: Built and maintain the jobs
when: May 2024 to now
flow: [Request, Feed, Read result, Confirm, Audit]
outcome: Found the jobs that failed silently.
plain: "Refunds, cancellations and shipping updates run as background jobs on a schedule. I build and repair these jobs, and I found three that were quietly failing while every dashboard said they were fine. Refunds sent to Amazon are now checked against Amazon's own answer."
summary: The scheduled jobs that keep orders, refunds and shipping moving, and the work of making sure they really succeed rather than just showing green.
stack: [PHP, Python, Amazon SP-API, Gmail API, Jenkins, MySQL]
metrics:
  - { value: "27.8K+", label: "refunds confirmed accepted by Amazon" }
  - { value: "3,600+", label: "scheduled job runs a month" }
  - { value: "15 min", label: "Walmart order audit cycle" }
tldr:
  - ["Built", "The refund, cancellation, tracking and audit jobs, and their fixes."]
  - ["Result", "27.8K+ refunds confirmed by Amazon’s own answer; three silent failures fixed at the root."]
  - ["Limit", "Success is still judged mostly by the scheduler’s green tick."]
usedBy: "Customer service"
constraint: "3,600+ scheduled runs a month"
---

## The problem
Some jobs looked successful when they were not.

Customer service raises refunds, and background jobs send them to Amazon. Other jobs cancel orders, track shipments and audit Walmart orders. A job scheduler (Jenkins) runs them all.

Two things were wrong. A refund counted as done as soon as Amazon accepted the file. Rejected refunds showed up only in a report a day later. And some jobs had stopped working while Jenkins still showed every run as a success.

## How it works
Each job runs on a schedule and reports by email.

1. **Send refunds to Amazon.** Refunds and cancellations go as files Amazon processes later (SP-API feeds). The refund amount is capped at Amazon's own item price.
2. **Read Amazon's answer.** Each run reads the results of earlier files. It marks every refund accepted or rejected, and saves Amazon's reason. It reads at most 5 results per account per run, because three other jobs share that Amazon limit.
3. **Audit Walmart orders every 15 minutes.** The job reads Walmart's confirmation, cancellation and tracking emails, newest first. It checks the order exists and that price, quantity and ship-to match ours. Cancelled orders must no longer be active.
4. **Record shipments.** Each shipment's tracking number is saved with its quantity. The first becomes the main tracking, and the rest are added as extras.
5. **Report.** The Walmart audit sends one email per run with two CSVs. One shows yes or no per check, with both values. The other lists tracking changes.

Other jobs read refund emails for AbeBooks, eBay and Walmart orders and move refunded orders forward. Some carrier status updates only ever move an order forward, never back. The Amazon India invoice parser (4K+ invoices) is on the document pipelines page.

## Decisions and trade-offs
I changed only what the data showed was broken.

- **Fix only EU and UK.** Amazon rejected EU and UK refunds (error 18010). The price we sent included VAT, which Amazon adds back itself. The rule changed three times in one day before it was right.
- **Let real results decide.** I checked 90 days of Amazon's answers, 6,112 refunds. Only EU and UK refunds with VAT were rejected. A "net price everywhere" fix would have under-refunded Japan, where Amazon treats the amount as including tax.
- **Leave shared code alone.** One job died because a shared helper closed the database connection. I gave that job a fresh connection per order. I did not change the helper other jobs depend on.
- **Keep old paths when adding new ones.** Refund jobs now read the new Gmail labels and still read the old ones.

## What broke, and how I fixed it
Three jobs failed silently while Jenkins showed every run as a success.

1. **The eBay refund job died after the first order of every run.** A shared helper closed the database connection, yet the script still returned "OK" (HTTP 200). It now uses a fresh connection per order.
2. **The customs tracking-number job lost its last records every run.** It holds one MySQL connection through about 30 minutes of carrier calls. MySQL drops a connection idle for 20 minutes. The job now checks the connection, reconnects before saving, and logs MySQL's error.
3. **Refund jobs read Gmail folders that stopped getting mail on 16 Nov.** Refund emails had moved to new labels. The jobs now read both, with new parsers, and skip partial refunds.

A daily report also kept listing orders already handled: 39 of 62 lines in recent emails. It now hides them.

## Known limits
Success is still judged mostly by the scheduler's green tick.

- **Next: every job reports processed and failed counts and alerts on zero work.** That would catch this whole class of silent failure. It is a recommendation, not done yet.
- **The Walmart audit does not write to the shared job log yet.** So its run count cannot be measured from the database.
- **I have not counted the orders each fix recovered.** The run counts show the jobs run, not how much each fix saved.

## Result
Refunds are now confirmed by Amazon's own answer, not assumed.

27.8K+ refunds are confirmed accepted from Amazon's results. The EU and UK rejections were traced to their cause across 6,112 real refunds. Three silent failures were found and fixed at the root. The scheduled jobs run 3,600+ times a month.
