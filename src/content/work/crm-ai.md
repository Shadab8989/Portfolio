---
title: Customer-support CRM with AI-assisted replies
short: CRM + AI
featured: true
order: 2
role: Primary developer
when: May 2024 to now
stat: "~4M emails"
flow: [Inbox, Filter, Thread, Draft, Send]
outcome: Nearly four million emails, sorted.
plain: "Customers email about their orders from Amazon, Walmart, eBay and our own websites. This system sorts that mail, links each message to the right order, and warns agents before a reply is late. It offers an AI-written draft in the customer's language, and an agent always reviews and sends it."
summary: "The support desk for marketplace orders. It pulls in customer mail and ties each message to the right order and thread. It tracks each marketplace's reply deadline. Agents get AI drafts and translation in 50+ languages, and they always send the reply themselves."
stack: [PHP, MySQL, Gmail API, OpenAI, Google Gemini, AWS S3]
metrics:
  - { value: "~4M", label: "customer emails processed" }
  - { value: "~789K", label: "conversation threads" }
  - { value: "150+", label: "users" }
  - { value: "10 to 15%", label: "less manual work" }
diagram: [Gmail inboxes, Noise filters, Order-aware threading, SLA timers, AI draft + translate, Send queue (60 s undo)]
card:
  title: "Support email, sorted with AI"
  before: "Orders found by hand"
  after: "AI drafts; a person sends"
  nums: [["~4M", "emails"], ["150+", "users"]]
tldr:
  - ["Built", "Mail intake, noise filters, order threading, reply deadlines and the AI features."]
  - ["Result", "~4M emails processed for 150+ users. Manual work fell 10 to 15% after the AI shipped."]
  - ["Limit", "No before-and-after numbers for missed deadlines, so I claim no SLA gain."]
usedBy: "Support agents (150+ users)"
constraint: "Reply deadlines of 20 to 48 hours"
---

## The problem
Agents had to answer order emails from many marketplaces, fast and in the right language.

Customers write about orders from Amazon, Walmart, eBay and our own websites. The mail lands in many inboxes. Agents had to find the order and keep conversations apart. They had to reply before each marketplace's deadline, in the customer's language.

## How it works
Every email goes through five steps before an agent sees it.

1. **Collect.** Mail is pulled from Gmail, and message bodies are stored on S3.
2. **Filter out noise.** Text is cleaned first: markup removed, lower-cased, spaces collapsed. Then filter rules check it, by exact words or words in order. A rule matches only when all four of its parts match. Promotions and system mail never reach an agent.
3. **Find the order.** The sender's marketplace decides which order-number pattern to look for. Numbers are taken from the subject and body. A number counts only if that order really exists in our system.
4. **Thread it.** A message joins its Gmail thread, unless the two sides name different orders. Then it starts a new thread.
5. **Watch the deadline.** Each marketplace has its own reply deadline (turnaround time, or SLA). Amazon allows 20 hours, Walmart 35, and most others 24 to 48. Threads with under 4 hours left raise an alert. When the deadline passes, an acknowledgement goes out on its own.

### Where the AI helps
The AI writes drafts; an agent always reviews and sends.

- **Draft and rephrase.** The model gets the thread, the order details, a cancellation flag and internal comments. I designed that context and the batch job. Drafts are made five at a time, in parallel.
- **Translate.** English drafts are translated into the customer's language, from a list of 55. Calls go through our own server (a proxy), in batches of up to 5 texts.
- **Read refund emails.** An LLM reads the email, pulls out the item code (SKU), and updates the refund status.
- **Classify customs tax codes.** The same internal AI gateway picks product tax codes (HS codes), with cost tracked per team. See the document pipelines page.

### Sending
Replies leave through a queue, not straight away. A new mail waits 60 seconds before it can be sent, so an agent can undo it. Each run sends up to 500 mails. It rotates across sending accounts in 60-second rounds, with a limit per account. Failed mails are retried.

## Decisions and trade-offs
Each choice keeps a person in control, or keeps the data honest.

- **Check output against real data.** An order number counts only if the order exists. AI output is always a draft, never an automatic send.
- **Different orders, different threads.** Gmail may say two emails are one conversation. If they name different orders, they are split anyway.
- **Undo by waiting.** A mail queued in the last 60 seconds is not picked up yet, so cancelling it is enough. Retries of failed mail skip the wait.
- **Send at a steady pace.** Each mailbox stays under its provider's limits, instead of failing in bursts.
- **Translate on the server.** The browser never calls the translation service directly. That avoids cross-site browser blocks (CORS) and keeps the endpoint hidden.

## What broke, and how I fixed it
The weak spot was the AI step for refund emails.

- **Refund reading relied on GPT alone.** Now, when GPT fails, a second model, Gemini, takes over (fallback).
- **Some refund emails were not recognised.** The refund-status job did not match certain Amazon subject lines. It now matches French and Polish, and later Japanese and Swedish ones.

## Known limits
Some results I cannot prove with numbers yet.

- **No before and after numbers for missed deadlines.** So I do not claim an SLA improvement.
- **4.8K merge requests were never carried out.** I still need to check whether they were rejected or stuck.
- **Some counts are estimates** from table statistics, such as the noise filter total.

## Result
About 4M emails processed for 150+ users.

That is ~789K conversation threads, with 289K+ active in the last year. 10.8K+ threads were merged, and ~1.8M noise mails were filtered automatically (est.). The CRM was designed for 20K emails a day. Manual work dropped 10 to 15% after the AI features shipped.
