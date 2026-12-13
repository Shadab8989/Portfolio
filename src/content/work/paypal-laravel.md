---
title: PayPal payments and refunds in Laravel
short: Payments backend
featured: false
order: 7
role: Built the payments backend
when: Sep 2026
flow: [Order, Capture, Webhook, Reconcile, Refund]
outcome: Built so retries cannot charge twice.
plain: "A business-to-business shop needed to take PayPal payments and give refunds. I built the server side so that a retry or a repeated message from PayPal cannot charge or refund anyone twice. Only finance staff can refund, and never more than was paid."
summary: "PayPal Orders v2 payments and refunds for a B2B bulk-buying app. It is designed so that retries, duplicate PayPal messages and unknown outcomes cannot charge or refund twice."
stack: [PHP 8.3, Laravel, PayPal Orders v2, Webhooks, PHPUnit]
metrics:
  - { value: "$10K+", label: "handled a month" }
  - { value: "15", label: "feature tests written (local suite)" }
  - { value: "1", label: "place that changes payment state" }
tldr:
  - ["Built", "The payments backend: orders, capture, webhooks and refunds."]
  - ["Result", "Handles $10K+ a month. Retries and repeated PayPal messages cannot charge or refund twice. 15 feature tests."]
  - ["Limit", "The tests live in a local suite, not yet in the shared repository."]
constraint: "PayPal messages can arrive twice, early or out of order"
---

## The problem
With payments, a retry must never become a second charge.

A B2B bulk-buying app needed PayPal payments and refunds. Requests get retried, and PayPal sends messages to our server when something changes (webhooks). Those messages can arrive twice, early or out of order. None of that may charge or refund twice.

## How it works
Every payment follows the same short path.

1. **The server sets the amount.** In live mode, an amount sent by the browser is refused.
2. **Each attempt gets a fixed request ID.** PayPal treats a repeat with the same ID as the same request. So doing it twice has the same effect as once (idempotent).
3. **PayPal's messages are checked and stored.** Each webhook's signature is verified. A queued job then re-reads the order from PayPal itself, instead of trusting the message.
4. **One place changes payment state.** Every path goes through one function. A checker job settles any payment whose outcome is unknown (reconciler).
5. **Refunds are guarded.** They need a finance permission and are capped at the amount captured. The PayPal invoice reference is kept for Zoho Books.

Other apps share the same PayPal account. Messages whose invoice ID is not ours are ignored.

## Decisions and trade-offs
I chose to trust PayPal's own record over any single message.

- **Re-read, do not trust the message.** Re-reading the order costs a call, but a duplicate, early or out-of-order message then has no second effect.
- **One state-change point.** The webhook job and the checker job use the same function, so they cannot record different answers.

## Known limits
The tests are not committed yet.

- **The 15 PayPal feature tests live in a local suite.** They are not yet in the shared repository.

## Result
A payments backend where retries are safe by design.

Amounts come from the server, retries reuse one request ID, and every PayPal message is verified and re-checked. One function changes payment state, and refunds need finance permission. 15 feature tests are written for it.
