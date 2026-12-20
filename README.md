# Pavel · Full-stack developer

I build web apps and Telegram tools in Belarus. I've sold two web platforms and about 15 bots. My current project is **[Lingza](https://lingza.pro/)**, an app for Russian speakers learning English.

## What happens after five years of daily practice?

In Lingza, ten questions give you a map of six skills. Change your study schedule and you can preview how each skill might progress over the next six months.

I used Codex to build a simulator to check those forecasts against the code that scores lessons. When I pushed it to five years of daily practice, a single learner's history grew past the API's write limit.

![Lingza simulation. Five years of history took 24.9 MB as JSON objects and 5.3 MB as packed arrays.](https://raw.githubusercontent.com/forkiydev/forkiydev/main/assets/history-size.svg)

I kept named fields in the planner and stored repeated records as arrays. Then I closed SQLite, reopened it and compared every restored field with the original.

[**Run a smaller example**](https://github.com/forkiydev/forkiydev/blob/main/examples/practice-history.test.mjs) · A standalone Node.js test with 36,500 synthetic reviews. The data and byte counts in this example are separate from the Lingza simulation.

```sh
node --test examples/practice-history.test.mjs
```

## Other work

**Telegram storefront** · Next.js, TypeScript, PostgreSQL  
I noticed a retailer switching between Telegram and Excel to answer stock questions. I pitched and built a Mini App so customers could check availability and book delivery in the same chat. One transaction creates the order, reserves stock and applies loyalty credits.

**MegaDrop and EZpoint** · Python, Flask, React, Fastify  
I designed three animated box-opening sequences for MegaDrop and wrote a Python simulator to check their payout rates. A client saw it and commissioned EZpoint, where I automated delivery of prepaid codes across three regions.
