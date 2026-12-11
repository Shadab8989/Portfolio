---
title: Async sourcing service with a Redis rate limiter
short: Sourcing service
featured: false
order: 6
role: Designed and built it
when: Sep 2026 to now
flow: [Search, Details, Match, Rate limit, Push]
outcome: Limits measured, not guessed.
plain: "The company lists AliExpress products for sale, so it needs their current prices and stock. This service keeps about 1.2 million product variants up to date and sends changes to our listings every hour. It paces itself just under AliExpress's real limits, which I measured."
summary: "An async FastAPI service that tracks ~1.2M product variants from AliExpress. It refreshes products from listed sellers first and pushes price and stock changes every hour. Many workers share each API's limit, so every call is paced by a Redis token bucket per API, tuned to limits I measured."
stack: [Python, FastAPI, asyncio, Redis (Lua), MySQL]
metrics:
  - { value: "~1.2M", label: "SKU variants tracked" }
  - { value: "~2.5M", label: "price and stock changes recorded (est.)" }
  - { value: "~89/min", label: "calls per API, under a measured ~100" }
  - { value: "Hourly", label: "push of price and stock changes" }
tldr:
  - ["Built", "The async service and its Redis rate limiter, tuned to limits I measured."]
  - ["Result", "~1.2M variants kept current; price and stock changes reach listings every hour."]
  - ["Limit", "A database-retry fix is written but not shipped yet."]
constraint: "~100 calls a minute per API, measured"
---

## The problem
Many workers share one small API limit, and going over it gets you blocked.

To sell AliExpress products, we need the current price and stock of every variant. A variant is one size or colour of a product (SKU). AliExpress documents 500 calls per second. In practice, calls were throttled at about 100 per clock minute and about 12,000 per UTC day. Those limits, and the bans, applied to each API separately.

Several jobs compete for that budget: refreshing known products, collecting new ones, and creating new listings.

## How it works
Every call waits for permission before it goes out.

1. **Find products.** Keyword and brand seeds lead to search, then product details.
2. **Clean the data.** Weights and sizes become pounds and inches. Descriptions become plain text under Excel's cell limit. A fingerprint key matches each product to what we already hold.
3. **Pace every call.** Each API has its own counter that refills at a steady rate (token bucket). A call takes one token, and waits when none are left. The bucket allows about 89 calls a minute, under the measured ~100.
4. **Refresh in priority order.** Products from sellers we already list refresh first. Only real changes are written, and each change is kept in a history table.
5. **Push every hour.** Price and stock changes go to our listing panel. Health checks alert if the push stops.

The bucket lives in Redis, as a small Lua script. Redis runs it as one step that nothing can interrupt (atomic). So two workers can never both take the last token.

## Decisions and trade-offs
I tuned to what the API really did, not to what its documents said.

- **Measured limits over documented ones.** Pacing for 500 calls a second would have meant bans.
- **One bucket per API, not one shared.** Bans were per API. One shared bucket would let a busy job starve the others.
- **Split the day into shares.** The ~12K daily budget is divided: one share for refresh, one for collection, and a priority share for new listings. No single job can use up the day.
- **Keep "slow down" apart from real errors.** The client separates throttle codes from true failures, so each gets the right handling.
- **Retry only what is safe.** Calls that got no answer are retried. So are saves that never started. A save that may have run is not repeated blindly.

## What broke, and how I fixed it
The hard part was keeping long push runs healthy.

- **Bans and stuck pushes.** Fixed with measured limits, a bucket per API, and retries for calls that got no answer.
- **Push runs hanging on dead connections.** Each run now has a time limit and connect timeouts. It recycles database connections that sat idle, and detects stale health checks.
- **False "push stopped" alerts.** On 20 Nov, production lost its database connection and the alert fired wrongly. I wrote a database retry: reads retry on a refused or dropped connection. Writes retry only when the connection was refused, because after a drop the write may already have happened.

## Known limits
One fix is written but not shipped.

- **The database retry is still local.** Until it ships, a dropped connection can still raise a false "push stopped" alert.
- **Row counts here are estimates** from table statistics.

## Result
A sourcing service that keeps ~1.2M variants current while staying under the real limits.

It tracks ~125K products and ~1.2M SKU variants. It has recorded ~2.5M price and stock changes and 1,231 sourcing runs (est.). Changes reach our listings every hour.
