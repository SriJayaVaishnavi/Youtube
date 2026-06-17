# UC2 Evidence Desk — Design Spec

**Date:** 2026-06-17
**Status:** Approved for implementation
**Owner:** TCS × YouTube demo team
**Demo target:** YouTube ops leadership

---

## 1. Purpose

Build a clickable, fully-interactive **reviewer console** that demonstrates how TCS resolves
the appeals of genuine creators who were **wrongly flagged and auto-demonetized** as
"fake / mass-produced" content.

The prototype is the proof artifact for the pitch's core thesis:

> **AI sorts and proposes. People decide. Confidence decides who.**

It must let a presenter walk an audience — with no technical knowledge — through one reviewer
resolving a wrongful flag in minutes, prove the model exercises *judgement* (not rubber-stamping),
and show the "handback" loop that shrinks the queue over time.

This is **Challenge 2 / Use Case 2** from the YouTube × TCS storyboard: *genuine creators wrongly
flagged and demonetized*. (The deepfake-impersonation use case is explicitly out of scope.)

## 2. The problem we are dramatizing

Honest creators (stop-motion, gaming, narrated stories) get auto-flagged as "mass-produced" under
tougher rules, demonetized, and their appeals are auto-denied in seconds with no human contact.
Grounding pain points from the storyboard (used as real copy in the demo):

- A second appeal submitted at **12:18 was denied at 12:19** — no human could have read it.
- A **650k-subscriber** channel was removed for nearly **a month** by an automated mistake.
- One creator went **64 days** with zero real human contact.
- An **18-year** clean record met only with automated replies.

Why automation can't finish the job: handmade content *looks* like spam to a filter; appeals are
auto-denied; originality/fair-use is a judgement call; today the only fix is going viral or tagging
@TeamYouTube publicly.

## 3. Scope

**Fidelity:** Phase 1 — interactive mockup. Fully clickable, scripted synthetic data, **no live LLM**.
All "AI" outputs (summaries, recommendations, draft replies) are pre-authored synthetic content
shipped with the app. Reversible, re-runnable, never depends on a network call mid-room.

**In scope (components):**
1. App shell (brand, reviewer identity + tier, live queue counter)
2. Appeal queue (triage)
3. Evidence dossier (+ well-being shield toggle)
4. Decision panel
5. Explanation composer
6. Handback (queue-shrink counter)

**Out of scope:** live LLM calls, real data/PII, supervisor/outcomes dashboard, the
deepfake-impersonation use case, authentication, persistence/backend, mobile layouts (desktop-first).

## 4. Architecture

- **Stack:** React 18 + Vite + TypeScript + Tailwind CSS. No backend.
- **State:** one lightweight global store (Zustand) holding `cases[]`, `activeCaseId`, the
  per-case decision state, an append-only `decisionLog`, and the `queueProjection` counter.
  All in-memory so every action is reversible and the demo resets cleanly (a "Reset demo" control).
- **Synthetic data:** a typed module under `src/data/` defines the 3 cases. The data *shape*
  mirrors a real case so a BPS SME can sanity-check the fields.
- **Navigation:** driven by store state, not URL routing. The presenter always moves forward
  through the arc; a "back to queue" returns to triage.

### View flow

```
Queue ──select case──▶ Case workspace
                         ├─ Dossier  (tab 1, default)
                         ├─ Decision (tab 2)
                         └─ Explanation (tab 3, only after "Overturn")
                              │
                              ▼ (overturn path)
                         Handback ──"turn into rule"──▶ queue counter ticks down
                              │
                              ▼
                         back to Queue
```

Escalate path: Decision → escalation confirmation → back to Queue (case marked "Escalated to T2").
Uphold path: Decision → uphold confirmation (no reinstatement, no creator reply) → back to Queue.

## 5. The three cases (prove judgement, not rubber-stamping)

| # | Case | Signals | AI rec | Expected reviewer action | Proves |
|---|------|---------|--------|--------------------------|--------|
| 1 | **Hero — stop-motion** (18yr-style clean record, 650k subs) flagged "mass-produced" | Strong originality signals (raw-footage match, frame variance, narration, upload cadence), clean record | **Overturn @ 0.91** | Overturn → compose reply → handback | The wrongful-flag fix, end to end |
| 2 | **Hard one — ambiguous** compilation channel | Conflicting signals; some reused footage, some original edit | **Low confidence → review** | **Escalate to T2** | The model isn't rubber-stamping |
| 3 | **Bad actor — genuine spam** re-uploader | Near-duplicate mass uploads, prior valid strikes | **Uphold** | Uphold (no reinstatement) | It's not "approve everything" |

Each case carries: creator profile, channel/strike history, monetization status, the appeal text,
a set of originality signals (each with a source label), the AI summary (citing signals), the AI
recommendation + confidence + reasoning + comparable past cases, and a pre-drafted creator reply.

## 6. Components

### 6.1 App shell
Top bar: TCS × YouTube brand mark, the reviewer's name + tier (e.g. "Maya R. · T1 Reviewer"),
a live **queue counter** ("Appeals in queue: N"), a global **well-being shield** master toggle,
and a "Reset demo" control. Clean, light, dense; TCS/YouTube red (`#ff2a2a` family) as the accent.

### 6.2 Appeal queue (triage)
A sorted list of the open cases. Each row: creator, flag reason, **confidence band** (High/Med/Low),
**risk** badge, an **SLA timer** ("appeal age"), and AI's proposed disposition. Sorted by
confidence/risk so the reviewer "starts their shift" here. Click a row → opens the case workspace.

### 6.3 Evidence dossier
Three-pane case file: **Creator** (tenure, subs, strike record, monetization status) ·
**Originality signals** (each signal as a labelled bar/row with its *source*, e.g. "raw-footage
match — Content ID", "frame-by-frame variance — Originality model") · **The appeal** (creator's
words). Above the panes, an **AI-assembled summary** that explicitly **cites which signal** each
claim rests on (no invented facts).

**Well-being shield** lives here: a toggle that blurs/grayscales any flagged thumbnails and replaces
audio with a text transcript. Default ON. "Reveal" is a deliberate, **logged** action (records that
the reviewer chose to view raw content). Demonstrates protection and throughput as the same lever.

### 6.4 Decision panel
Shows the **AI recommendation** (e.g. "Overturn the flag — confidence 0.91"), the reasoning, and
**comparable past cases**. Three actions: **Overturn / Uphold / Escalate**. A **one-line rationale
is required** before any action commits. The AI never auto-decides — the action is always a human
click, and the click + rationale + whether it agreed with the AI is written to the decision log.

### 6.5 Explanation composer
(Overturn path only.) An **AI-drafted, plain-English** reply tied to the actual reasoning, shown in
an editable field. **Guardrail:** the reviewer cannot "Approve & send" an unedited/unread draft —
the send button enables only after the reviewer has edited or explicitly acknowledged the draft.
The human signature is the product. Sending restores monetization (state change) and logs the reply.

### 6.6 Handback
After a confirmed mistake: **(1) Tag the false-positive pattern** (e.g. "hand-made stop-motion read
as mass-produced") → **(2) Propose a rule** candidate (with a human sign-off control) → **(3) Show
the shrink**: an **animated queue-shrink counter** projecting fewer future appeals. Clearly labelled
**"illustrative simulation."**

## 7. Design rules baked in (the differentiators)

1. **Confidence routes; the human decides.** Confidence picks the lane; a human click makes the call.
2. **A name on every call.** Every decision logs reviewer + rationale + agreement-with-AI.
3. **Reversible & accountable.** Nothing is a dead end; the demo resets cleanly.
4. **No silent auto-rejection.** Overturns always produce a human-signed explanation.
5. **Well-being is a visible feature**, not a values slide — built to ISO 45003 / WHO framing.

## 8. Testing

Vitest + React Testing Library on the **store logic only** (it's a demo — no pixel tests):
- Decision routing: overturn → exposes Explanation tab + Handback; escalate/uphold → return to queue
  with the right case status.
- Reversibility & log: each action appends exactly one entry capturing reviewer, rationale, and
  agreement-with-AI; "Reset demo" restores initial state.
- Composer guardrail: "Approve & send" is disabled until the draft is edited or acknowledged.
- Queue counter: decrements on resolution; handback updates the projection.

## 9. Project structure

```
uc2-evidence-desk/
  docs/superpowers/specs/      # this spec + plan
  src/
    data/cases.ts              # 3 synthetic cases (typed)
    store/useDeskStore.ts      # Zustand store + actions
    components/
      AppShell.tsx
      AppealQueue.tsx
      EvidenceDossier.tsx
      WellbeingShield.tsx
      DecisionPanel.tsx
      ExplanationComposer.tsx
      Handback.tsx
    types.ts
    App.tsx
    main.tsx
  index.html  vite.config.ts  tailwind.config.js  tsconfig.json  package.json
```

## 10. Open items (not blockers for the prototype)

- Real confidence-band thresholds, SLA targets, and the fast-lane spot-check rate are placeholders
  to be calibrated with BPS data later. The UI labels them as directional.
- The handback queue-shrink projection is illustrative until real volumes are available.
