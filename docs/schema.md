# Extraction Schema v0.2

Two layers, deliberately separated:
- **Extraction contract** — what the model returns. Nothing here encodes human decisions.
- **Application record** — extraction + client-managed state. The app owns these fields; the model never emits them.

## Application record (full shape)

```json
{
  "mutations": [
    {
      "id": "string",
      "type": "create_person | create_org | create_deal_implicit | update_deal_stage | log_interaction | relationship_signal | next_action",

      "confidence": 0.0,
      "confidence_band": "high | medium | low",
      "confidence_reason": "string — one sentence citing what in the source justifies the score",
      "requires_human_review": true,
      "evidence": {
        "source_text": "verbatim sentence(s) from input — UI highlighting keys off exact match",
        "char_offsets": [0, 0]
      },
      "payload": {},

      "review_status": "pending | accepted | edited | rejected",
      "edited_payload": null
    }
  ],
  "input_metadata": {
    "source_type": "email_thread | meeting_notes | call_transcript",
    "detected_entities": ["string"]
  }
}
```

**Field ownership:**

| Field | Owner | Notes |
|---|---|---|
| id, type, confidence, confidence_band, confidence_reason, evidence, payload, input_metadata | Model | The extraction contract |
| requires_human_review | Derived (client) | Computed from policy below — model never sets it |
| review_status, edited_payload | Client | Initialized to "pending" / null on receipt |

`char_offsets` are advisory only. The UI highlights evidence via exact `source_text` substring match with graceful fallback if no match; offsets are retained for future tooling but nothing depends on them.

## requires_human_review policy

A policy flag, independent of confidence. Interpretation-changing mutations always require individual review; additive, reversible mutations at high confidence may be pre-checked.

| Type | requires_human_review | Rationale |
|---|---|---|
| update_deal_stage | always true | Changes pipeline truth |
| relationship_signal | always true | Subjective interpretation of human behavior |
| create_deal_implicit | always true | Creates pipeline commitment from inference |
| create_person | true unless band = high | Additive, reversible |
| create_org | true unless band = high | Additive, reversible |
| log_interaction | true unless band = high | Additive, low-stakes |
| next_action | true unless band = high | Additive, but assigns work — borderline; revisit |

Demo behavior: `requires_human_review: true` cards are never pre-checked regardless of confidence.

## Confidence bands

- **high** ≥ 0.85 — pre-checked in queue *unless* requires_human_review
- **medium** 0.50–0.84 — unchecked, needs review
- **low** < 0.50 — collapsed accordion; visible on demand, never silently discarded

## Typed payloads

Common optional linking fields available on every payload: `related_person`, `related_org`, `related_deal`.

### create_person
```json
{
  "name": "Marcus Cole",
  "title": "Founder/CEO",
  "org": "Lattice Robotics",
  "email": "marcus@latticerobotics.com",
  "role_in_deal": "founder | investor | advisor | banker | counsel",
  "note": "optional — e.g. 'partial: no last name or email in source'"
}
```
Unknown fields are omitted or null — never inferred. A missing email is a missing email.

### create_org
```json
{
  "name": "Lattice Robotics",
  "type": "target | portfolio | co-investor | lp | service_provider",
  "sector": "warehouse robotics",
  "stage": "Seed"
}
```

### create_deal_implicit
```json
{
  "deal_name": "Lattice Robotics",
  "stage": "Sourced",
  "related_org": "Lattice Robotics",
  "trigger": "warm intro received with deck attached"
}
```

### update_deal_stage
```json
{
  "deal_name": "Lattice Robotics",
  "from_stage": "Diligence",
  "to_stage": "Term Sheet",
  "trigger": "founder confirmed lead; term sheet being sent"
}
```
`from_stage` may be null if the source doesn't establish it; the app reconciles against current CRM state and surfaces a conflict if they disagree.

### log_interaction
```json
{
  "participants": ["Marcus Cole"],
  "channel": "email | meeting | call",
  "date": "2026-06-08 (or source-verbatim like '6/8' if year not stated)",
  "summary": "≤25 words, factual, no speculation"
}
```

### relationship_signal
```json
{
  "person": "Priya Raman",
  "direction": "warming | cooling",
  "signal_type": "responsiveness | intro_made | meeting_accepted | went_dark",
  "related_org": "Hawthorn VC"
}
```

### next_action
```json
{
  "action": "Send term sheet — $4M on $16M post",
  "owner": "me | named person",
  "due_date": "2026-06-12 (or source-verbatim like 'Friday' if undatable)",
  "related_person": "Marcus Cole",
  "related_org": "Lattice Robotics",
  "related_deal": "Lattice Robotics"
}
```
Dates: normalize to ISO only when the source supports it unambiguously; otherwise preserve source phrasing. Fabricated date resolution is a hallucination, and the eval set checks for it.

## Eval implications

Evals assert on: `type`, `confidence_band`, `requires_human_review` (computed via policy), and key payload fields. Evals do **not** assert on `confidence_reason` text (free text, no exact match) or exact `confidence` floats — band-level calibration is the testable claim.

## Changelog
- v0.2 — Added confidence_reason; requires_human_review with type-based policy; review_status/edited_payload as client-owned layer; typed payloads with linking fields; char_offsets demoted to advisory; date-normalization rule.
- v0.1 — Initial: six mutation types, confidence bands, evidence with offsets. create_deal_implicit added at Checkpoint 2.
