# Ambient CRM Update Agent — UX Spec (v0.1)

**Purpose:** Demonstrate ambient, AI-driven CRM intelligence with human-in-the-loop trust calibration. The demo argument: a self-building CRM earns trust not by writing silently, but by proposing transparently.

## Layout (single page, desktop-first, usable at tablet width)

Three-panel layout:

```
┌──────────────┬──────────────────────┬──────────────────┐
│  1. SOURCE   │  2. REVIEW QUEUE     │  3. CRM STATE    │
│  (input)     │  (proposed updates)  │  (mock records)  │
└──────────────┴──────────────────────┴──────────────────┘
```

### Panel 1 — Source
- Scenario picker: 5 chips ("Founder intro", "Diligence notes", "Pass email", "Intro request", "Term sheet call") + "Paste your own".
- Read-only text view of the selected input (editable in paste-your-own mode).
- Primary button: **Extract updates**. Loading state: skeleton cards in Panel 2 with status line ("Reading source… identifying entities… scoring confidence…").
- Evidence linking: when hovering a card in Panel 2, the source sentence(s) backing it highlight in Panel 1. This is the trust mechanic — every proposal is traceable.

### Panel 2 — Review Queue
- Cards grouped by confidence band, in this order:
  - **High (≥0.85):** pre-checked checkbox, green-tinted band indicator. Still requires explicit "Apply" — nothing writes itself.
  - **Medium (0.50–0.84):** unchecked, amber indicator.
  - **Low (<0.50):** collapsed accordion labeled "Low-confidence suggestions (n)" — visible on demand, never silently discarded.
- Card anatomy: type icon + label (e.g., "New person"), payload fields rendered as compact key/value rows, confidence score, evidence snippet (first ~80 chars, hover for full + source highlight).
- Card actions: **Accept** (checkbox), **Edit** (inline field editing — payload fields become inputs), **Reject** (card dims, moves to a "Rejected (n)" footer — recoverable, also never silently discarded).
- Queue footer: "**Apply n updates**" primary button + count summary ("4 accepted · 1 edited · 1 rejected").

### Panel 3 — CRM State
- Tabs: People · Orgs · Deals · Activity · Tasks. Simple record cards/rows.
- Pre-seeded with minimal existing records (Priya Raman, the Lattice deal at an earlier stage) so stage *updates* and dedupe behavior are demonstrable — extraction against an empty CRM hides half the intelligence.
- On Apply: accepted mutations animate into the relevant tab; deal stage changes show old→new. A subtle "updated just now" badge marks new/changed records.
- Dedupe behavior: if a create_person matches an existing record by name+org, the card in Panel 2 renders as "Update existing: Priya Raman" instead of "New person." (Shallow string match is fine for the demo; the README discusses what real identity resolution requires.)

## Interaction principles (these are the PM argument, stated in the README too)
1. **Nothing writes automatically.** High confidence buys pre-checking, not auto-apply.
2. **Nothing disappears silently.** Low-confidence and rejected items remain inspectable.
3. **Every proposal carries evidence.** No claim without a source sentence.
4. **Edits are first-class.** The expected dominant behavior is "almost right, small fix" — friction here kills adoption.

## States
- Empty: brief explainer + arrow to scenario picker.
- Error (API failure / malformed JSON): non-blocking toast + "Retry"; raw response inspectable behind a "details" disclosure.
- Applied: queue clears to a summary state with "Extract another source."

## Visual tone
Clean SaaS neutral: white/near-white surfaces, slate text, single indigo accent, confidence bands as the only strong color (green/amber/gray). No Affinity branding or logo — visibly inspired-by, not imitation.

## Architecture
- Static front end (single HTML file, vanilla JS or light React) on Netlify.
- `/.netlify/functions/extract` proxies Anthropic API; `ANTHROPIC_API_KEY` as Netlify env var; model: Sonnet; system prompt enforces JSON-only output matching schema v0.1.
- No persistence, no auth. CRM state is in-memory per session — refresh resets. (README notes this as deliberate demo scope.)

## Out of scope (deliberately)
Real Affinity integration, auth, persistence, mobile layout, multi-deal pipelines, attachment parsing. Each appears in the README's "what I'd build next" section instead.
