# Cards Pricing Intelligence Engine

**Live demo → [card-pricing-engine.vercel.app](https://card-pricing-engine.vercel.app)**

A React-based simulation of card payment processing economics. Given a merchant profile, the engine computes revenue, cost, and margin across three pricing models and recommends the optimal strategy — with full methodology transparency.

---

## Why I Built This

Pricing decisions in payments are often made with static rules and manual judgment. This tool explores what a structured, merchant-profile-aware pricing engine could look like: one where every recommendation is traceable, every assumption is visible, and the logic updates in real time as inputs change.

The core question it answers: *for a given merchant, which pricing model maximizes margin — and why?*

---

## What It Does

Enter a merchant profile (monthly volume, average transaction size, credit card mix, international exposure) and the engine:

- **Recommends** the highest-margin pricing model via a 3-step decision tree
- **Compares** all three models side-by-side with full revenue, cost, and margin breakdown
- **Visualizes** how margin changes across the credit mix spectrum for each model
- **Explains** the decision logic with live values — decisive steps highlighted, bypassed steps dimmed
- **Benchmarks** merchant all-in cost against Adyen, Braintree, Square, and Checkout.com

Four preset merchant archetypes (SaaS, Marketplace, Ecommerce, High Debit) make it immediately explorable.

---

## Pricing Models

| Model | Rate | Fixed Fee | Best for |
|-------|------|-----------|----------|
| Flat Rate | 2.90% | $0.30/tx | Simple, predictable; small ticket sizes |
| IC++ | Interchange + 0.50% markup | — | High-volume, low credit mix |
| Blended | 2.50% | $0.25/tx | Mid-market default |

**Recommendation logic:**
1. Volume > $1M **and** credit mix < 60% → IC++
2. Avg transaction < $20 → Flat Rate
3. All other cases → Blended

---

## Key Design Decisions

**Single-file architecture.** All logic — pricing engine, insight generation, components, styles — lives in `src/App.jsx`. This was a deliberate tradeoff: faster iteration and easier portability over separation of concerns. A production version would split into `src/lib/pricing.js`, `src/lib/insights.js`, and `src/components/`.

**Merchant cost framing in competitive benchmark.** The comparison table shows what merchants pay, not what processors earn. This is the frame that matters in a sales or pricing conversation — interchange is identical across all rows, only the model changes.

**IC++ margin math is intentionally different.** The sensitivity chart plots IC++ margin as `markup revenue / total revenue`, not the generic `(revenue - cost) / revenue` formula used for Flat and Blended. This reflects the actual economic reality: Stripe's margin on IC++ is always exactly the 0.5% markup, immune to card mix changes. The percentage line slopes because the revenue denominator shifts with interchange passthrough — but the dollar margin never moves.

---

## Tech Stack

React 18 · Vite · Plain CSS-in-JS · Deployed on Vercel

---

## Project Status

This is an active work-in-progress. Features on the roadmap include mobile responsive layout, PDF export, a "what changed" delta panel, and animated chart transitions.

Known limitation: the current layout is desktop-optimized. Mobile responsiveness is on the backlog.

---

*Built by Alex · React + Vite · Deployed on Vercel*
