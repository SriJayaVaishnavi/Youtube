# UC2 Evidence Desk — Appeals Review (Prototype)

Interactive demo of a reviewer console for **wrongly-flagged creator appeals** — honest
creators auto-demonetized as "fake / mass-produced" whose appeals are auto-denied.

AI assembles the case; **a person decides**; the creator gets a human-signed reply; the
mistake becomes a rule. It is the proof artifact for the pitch's thesis:

> **AI sorts and proposes. People decide. Confidence decides who.**

> Demo prototype. All creators, content, signals, and metrics are **synthetic**.
> No live AI, no network calls, no PII. Every action is in-memory and reversible.

## Run

```bash
npm install
npm run dev      # open the printed localhost URL
npm test         # run the test suite (33 tests)
npm run build    # type-check + production build
```

## The demo arc (4–6 min)

1. **Queue** — three appeals sorted by risk, then confidence. AI proposes a disposition per row.
2. **Pip & Clay Studio (A-2291)** — the hero: review the dossier → **Overturn** → write the
   human reply → the **handback** turns the false positive into a rule and shrinks the queue.
3. **DailyClips Digest (A-2304)** — the hard one: conflicting signals → **Escalate** to a T2
   specialist (proves it isn't rubber-stamping). Toggle the well-being shield here to show
   exposure controls on flagged media.
4. **TrendRipper (A-2317)** — the bad actor: duplicate re-uploads, repeat strikes → **Uphold**
   (proves it isn't "approve everything").

Use **Reset demo** (top bar) to start over at any point.

## Live AI (the three LLM jobs)

The strawman's "light LLM" layer is wired: **assemble** (dossier summary), **recommend**
(reasoning behind the call), and **draft** (reply to the creator) are generated live by an LLM.
The disposition + confidence stay scripted so the demo arc is deterministic — the AI writes the
prose, it never changes the call.

- Provider: **Groq** (OpenAI-compatible). Set the key in `.env` (gitignored):
  ```
  GROQ_API_KEY=gsk_…
  GROQ_MODEL=llama-3.3-70b-versatile
  ```
- The key is read **only** by the Vite dev server and injected into requests via a same-origin
  proxy (`/api/groq` → Groq), so it never ships in the browser bundle and there's no CORS issue.
  Requires `npm run dev` (the proxy is a dev-server feature).
- **Bulletproof fallback:** if the key is missing/invalid or the network blips, every job falls
  back to the pre-authored text and the UI shows an **"AI · scripted"** badge (vs **"AI · live"**).
  The demo never breaks. Live token usage is shown in the top bar.

## Design notes

- **Aesthetic:** a calm, high-trust light workspace under a near-black YouTube-Studio top rail,
  carrying the red play-mark. The recurring motif is an **equalizer-style meter** — every
  confidence / originality reading is drawn as a waveform, tying the evidence back to the medium
  (video + audio).
- **Type:** Bricolage Grotesque (display + numerals), Hanken Grotesk (UI body), JetBrains Mono
  (forensic case-IDs). Loaded from Google Fonts (`index.html`); degrades to a system grotesque
  stack offline.
- **Trust details:** the AI summary footnotes each claim to the originality-signals pane; the
  AI's proposed action is marked but never pre-selected; no reply sends unread; the well-being
  shield is ON by default and revealing flagged media is a logged action.

## Architecture

Single-page React app, no backend. A Zustand store (`src/store/useDeskStore.ts`) holds all
state — cases, active case, view/tab, decision log, well-being shield, handback projection — so
every action is reversible and **Reset demo** restores a clean deep-copy of the three cases.
Navigation is store-state-driven, not URL routing.

**Stack:** React 18 · Vite · TypeScript · Tailwind CSS · Zustand · Vitest + React Testing Library.
