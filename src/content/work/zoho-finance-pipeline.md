---
title: Card-to-books reconciliation in Zoho Books
short: Finance pipeline
featured: true
order: 3
role: Designed and built it, end to end
when: Jan 2026 to now
stat: "~100K purchases matched"
flow: [Read, Match, Bill, Record, Audit]
outcome: When unsure, it records nothing.
plain: "Finance must record every card purchase in Zoho Books, the company's accounting software. This system matches each card charge to its purchase and records the bill and payment. It never moves money, and when something does not add up, it holds the record for a person."
summary: "Reads card and bank statements in six formats and matches each charge to the purchase it paid for. Then it books the bill and records its payment in Zoho Books, for the US and India. The charges are already paid, so the goal is exact books. If a money check cannot be completed, it writes nothing (fail closed)."
stack: [PHP, Python, MySQL, Redis, Zoho Books API, AWS S3, Jenkins]
metrics:
  - { value: "~100K", label: "purchases matched to their card charge" }
  - { value: "34.8K", label: "bills booked with their payments recorded" }
  - { value: "218K", label: "events in the audit log" }
  - { value: "~$15M", label: "bill value recorded" }
diagram: [Statements (6 formats), Parse + de-duplicate, Match (lock per marketplace), Bill (one per charge key), Record payment (gate), Audit log + dashboard]
card:
  title: "Card charges matched to bills"
  before: "Matched by hand"
  after: "Automatic; holds anything unsure"
  nums: [["~100K", "purchases matched"], ["34.8K", "bills recorded"]]
tldr:
  - ["Built", "The whole pipeline, end to end, with finance as the main stakeholder."]
  - ["Result", "~100K purchases matched and 34.8K bills recorded, every step in a 218K-event audit log."]
  - ["Limit", "29.5K purchases have no matching charge yet; 277 wait for a person on purpose."]
usedBy: "Finance, US and India"
constraint: "Zoho’s daily API cap per organisation"
context:
  in: ["Card and bank statements, 6 formats", "Finance: rules and reviews"]
  parts: ["Parser per format", "Matcher, locked per marketplace", "Bill job", "Payment gate"]
  out: ["Zoho Books API, US and India", "MySQL: charges and matches, unique keys", "Redis: daily API quota", "Audit log and finance dashboard"]
---

## The problem
Finance was matching card charges to purchases by hand.

The company buys every day: Amazon orders, book vendors and subscriptions, paid by card or bank. Finance had to find which charge paid for which purchase, then type each bill and its payment into Zoho Books. The old tool, from 2022, only covered Amex statements.

Finance is my main stakeholder. They upload the statements, review what the system holds back, and set the rules for edge cases. What makes it hard:

- **The books must be exact.** A payment recorded twice, or for the wrong amount, breaks the accounts.
- **Six statement formats**, each with its own layout.
- **Two Zoho organisations**, US and India, with Indian GST rules. Several companies share buying accounts.
- **Limits.** Zoho caps API calls per organisation per day, and long runs outlive a login token.

## How it works
Zoho Books is the accounting record. The charges were already paid; this system matches them and records bills and payments. It never moves money.

1. **Read the statements.** One parser per format writes into one table. Each charge has a unique key, so uploading the same file twice adds nothing.
2. **Match each charge to its purchase (reconciliation).** Each marketplace has its own rules, strictest first. Amazon.com uses the payment reference, then order number plus amount. Amazon India uses the card's last four digits, the amount and five days either side. A match with the wrong amount is held for review, and the charge stays free.
3. **Book the bill** under the right company, vendor and tax treatment. In India, an unregistered seller gets a Bill of Supply (no GST), which avoids a reverse-charge error.
4. **Check before recording a payment.** Every payment passes the gate below. By default the job only rehearses (dry run); live mode must be asked for.
5. **Record and log it.** Each charge gets its own payment record, and every step writes an event to an audit log.

Finance sees all of it on a dashboard, with a company filter, variance, errors and CSV export.

### The payment gate
Before recording a payment, the system asks Zoho what is still owed on the bill (the balance). Only one copy of the job may run at a time.

| What it finds | What it does |
|---|---|
| Balance cannot be read | Refuses. Records nothing. |
| Balance is 0 | Marks the row paid. Posts nothing to Zoho. |
| Amount differs from the balance | Not paid. The reason is saved. |
| Tagged charges add up to a different total | Refuses. |
| Everything agrees | Records one payment per charge, skipping any already on the bill. |

Charges already on the bill are skipped, so a stopped run can simply run again.

## Decisions and trade-offs
Most choices trade a little convenience for books that stay correct.

### Keep going on the quota, stop on the balance
Two checks behave in opposite ways, on purpose.

A Redis counter tracks Zoho's daily API limit. Each worker reserves its slot in one step no other worker can interrupt (atomic increment), so parallel workers cannot overshoot together. If Redis is down, work carries on (fail open): the counter only protects a limit.

The balance check protects money records. If the balance cannot be read, the payment is refused (fail closed).

### Other choices
- **One charge, one bill, enforced by the database.** A unique key blocks a second bill, even if the code has a bug.
- **A company must always be chosen.** Companies share buying accounts, so without it one company's charge could land in another's books.
- **No guessing.** Amazon India never matches without the card number. A looser Amazon.com rule is opt-in, locked to what finance approved.
- **Readers before writers.** Before adding refunds to the purchase table, I switched every reader to charges only and checked nothing changed.

## What broke, and how I fixed it
Most of these bugs came from retries and overlapping runs.

### A retry kept an old amount
A retried match kept the first amount it had saved, and the payment step recorded that old amount. I found it after a live retry, reading the bills back from Zoho.

Then I swept the whole Zoho organisation (150K+ bills) to measure the scope: 41 bills were affected. With approval, I backed up and corrected those 41 payment records, and checked each one back at zero balance. The guard shipped the same day: record only when the amount equals the Zoho balance.

### Other fixes
- **One order, several charges.** The importer kept only the first charge row. Now every row is kept, and each charge gets its own payment record.
- **Two runs, one charge.** Overlapping runs could claim the same charge. A lock per marketplace now stops this.
- **Duplicate bills.** Cleaned up in phases (export, delete, backfill), then guarded with a single-run lock and a duplicate-bill check.
- **Long runs dying at one hour.** The Zoho login token expired mid-run. It now refreshes five minutes early.

## Known limits
Some things are still open, and I would rather list them than hide them.

- **29.5K purchases have no matching charge yet.** Each is saved as failed, and a retry mode comes back to it.
- **277 matches wait for a person** because the amount differs. That is on purpose.
- **The multi-charge payment path is new.** So far, 6 bills were recorded as paid from 12 charges, every run supervised.
- **Refunds are matched in our database only**, not recorded in Zoho.
- **No hours-saved figure.** Nobody measured the manual effort before, so I do not claim one.

## Result
Tens of thousands of bills now reach Zoho without anyone typing them.

94K+ purchases are matched to their card charge, and 34.8K bills are booked with their payments recorded. 277 mismatches were held for review instead of booked wrong. 18K+ refund rows went in with 0 duplicates. Every step is traceable in a 218K-event audit log, and about $15M in bill value is recorded.

When finance asked about 103 charges, I answered per charge: 86 matched, 17 waiting on their decision.
