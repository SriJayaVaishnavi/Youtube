# UC2 Evidence Desk Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a clickable, interactive reviewer console that demonstrates resolving a wrongly-flagged-creator appeal — AI assembles the case, a human decides, the creator gets a human reply, and the mistake becomes a rule.

**Architecture:** Single-page React app, no backend. A Zustand store holds all state (cases, active case, view/tab, decision log, well-being shield, handback projection) in-memory so every action is reversible and the demo resets cleanly. Three pre-authored synthetic cases drive the whole flow. Navigation is store-state-driven, not URL routing.

**Tech Stack:** React 18, Vite, TypeScript, Tailwind CSS, Zustand (state), Vitest + React Testing Library (tests). Node 22 / npm 10.

## Global Constraints

- **No live LLM / no network calls.** All AI outputs (summary, recommendation, draft reply) are pre-authored synthetic strings in `src/data/cases.ts`.
- **No real data / no PII.** All creators and content are fictional.
- **Confidence routes; the human decides.** No action ever auto-commits — every decision is a human click that requires a one-line rationale and writes one `DecisionLogEntry`.
- **No silent auto-rejection.** The Overturn path must go through the Explanation composer; the composer's "Approve & send" stays disabled until the draft is edited or explicitly acknowledged.
- **Well-being shield default ON.** Revealing raw content is a deliberate, logged action.
- **Desktop-first**, clean light ops-tool UI. Accent color: TCS/YouTube red `#ff2a2a` (deep `#cc0000`). Brand mark text: "TCS × YouTube".
- **Handback queue-shrink counter** must be labelled "illustrative simulation".
- Run all commands from the project root `uc2-evidence-desk/`.

---

### Task 1: Scaffold the app and test infrastructure

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/setupTests.ts`
- Test: `src/smoke.test.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: a runnable Vite app (`npm run dev`), a passing test command (`npm test`), Tailwind available app-wide, `App` default export rendering a placeholder.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "uc2-evidence-desk",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^4.5.5"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.20",
    "jsdom": "^25.0.0",
    "postcss": "^8.4.45",
    "tailwindcss": "^3.4.10",
    "typescript": "^5.5.4",
    "vite": "^5.4.3",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 2: Create config files**

`vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
} as any)
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

`tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

`tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: { DEFAULT: '#ff2a2a', deep: '#cc0000' },
        ok: '#15803d',
        warn: '#b45309',
      },
    },
  },
  plugins: [],
}
```

`postcss.config.js`:
```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
}
```

- [ ] **Step 3: Create the HTML entry and styles**

`index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Evidence Desk — Appeals Review</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root { height: 100%; }
body { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
```

`src/setupTests.ts`:
```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 4: Create `src/main.tsx` and a placeholder `src/App.tsx`**

`src/main.tsx`:
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

`src/App.tsx`:
```tsx
export default function App() {
  return <div className="p-8 text-2xl font-bold">Evidence Desk</div>
}
```

- [ ] **Step 5: Write the smoke test**

`src/smoke.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import App from './App'

test('app renders the Evidence Desk heading', () => {
  render(<App />)
  expect(screen.getByText('Evidence Desk')).toBeInTheDocument()
})
```

- [ ] **Step 6: Install and run the test (expect PASS)**

Run: `npm install && npm test`
Expected: vitest reports 1 passed test (`smoke.test.tsx`).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold React+Vite+TS+Tailwind+Zustand+Vitest"
```

---

### Task 2: Domain types and the three synthetic cases

**Files:**
- Create: `src/types.ts`, `src/data/cases.ts`
- Test: `src/data/cases.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - Types: `Disposition = 'overturn' | 'uphold' | 'escalate'`, `ConfidenceBand = 'High' | 'Medium' | 'Low'`, `CaseStatus = 'open' | 'overturned' | 'upheld' | 'escalated'`, and interfaces `OriginalitySignal`, `ComparableCase`, `CreatorProfile`, `CreatorCase`, `DecisionLogEntry`.
  - Data: `INITIAL_CASES: CreatorCase[]` (length 3) and `REVIEWER = { name: 'Maya R.', tier: 'T1 Reviewer' }`.

- [ ] **Step 1: Write the failing test**

`src/data/cases.test.ts`:
```ts
import { INITIAL_CASES, REVIEWER } from './cases'

test('there are exactly three cases', () => {
  expect(INITIAL_CASES).toHaveLength(3)
})

test('the three cases cover overturn, escalate, and uphold recommendations', () => {
  const recs = INITIAL_CASES.map((c) => c.aiRecommendation).sort()
  expect(recs).toEqual(['escalate', 'overturn', 'uphold'])
})

test('every case has signals, a draft reply, and an AI summary that is non-empty', () => {
  for (const c of INITIAL_CASES) {
    expect(c.signals.length).toBeGreaterThan(0)
    expect(c.draftReply.length).toBeGreaterThan(0)
    expect(c.aiSummary.length).toBeGreaterThan(0)
    expect(c.confidence).toBeGreaterThanOrEqual(0)
    expect(c.confidence).toBeLessThanOrEqual(1)
  }
})

test('reviewer identity is defined', () => {
  expect(REVIEWER.name).toBeTruthy()
  expect(REVIEWER.tier).toBeTruthy()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- cases`
Expected: FAIL — cannot resolve `./cases`.

- [ ] **Step 3: Create `src/types.ts`**

```ts
export type Disposition = 'overturn' | 'uphold' | 'escalate'
export type ConfidenceBand = 'High' | 'Medium' | 'Low'
export type CaseStatus = 'open' | 'overturned' | 'upheld' | 'escalated'
export type RiskLevel = 'Low' | 'Medium' | 'High'

export interface OriginalitySignal {
  id: string
  label: string
  source: string
  strength: number // 0..1, drives the bar width
  detail: string
}

export interface ComparableCase {
  id: string
  summary: string
  outcome: Disposition
}

export interface CreatorProfile {
  name: string
  channel: string
  tenureYears: number
  subscribers: number
  priorValidStrikes: number
  monetization: 'active' | 'suspended'
}

export interface CreatorCase {
  id: string
  creator: CreatorProfile
  flagReason: string
  appealText: string
  appealAgeLabel: string
  confidence: number // 0..1
  confidenceBand: ConfidenceBand
  risk: RiskLevel
  aiSummary: string
  aiRecommendation: Disposition
  aiReasoning: string
  comparables: ComparableCase[]
  signals: OriginalitySignal[]
  draftReply: string
  hasGraphicContent: boolean
}

export interface DecisionLogEntry {
  caseId: string
  reviewer: string
  action: Disposition
  rationale: string
  agreedWithAi: boolean
  timestamp: string
}
```

- [ ] **Step 4: Create `src/data/cases.ts`**

```ts
import type { CreatorCase } from '../types'

export const REVIEWER = { name: 'Maya R.', tier: 'T1 Reviewer' }

export const INITIAL_CASES: CreatorCase[] = [
  {
    id: 'A-2291',
    creator: {
      name: 'Pip & Clay Studio',
      channel: '@pipandclay',
      tenureYears: 9,
      subscribers: 650000,
      priorValidStrikes: 0,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "mass-produced / inauthentic"',
    appealText:
      'This is hand-made stop-motion. Each episode is ~200 hours of work over many weeks. ' +
      'I film frame by frame on a physical set and narrate every scene myself. Nothing here is ' +
      'mass-produced or AI-generated. I have had a clean channel for nine years.',
    appealAgeLabel: '64 days open',
    confidence: 0.91,
    confidenceBand: 'High',
    risk: 'Low',
    aiSummary:
      'Long-tenure creator (9 yrs, 0 valid strikes) flagged as mass-produced. Originality signals ' +
      'are strong: raw-footage match confirms on-set capture [Content ID], frame-by-frame variance ' +
      'is high and inconsistent with batch generation [Originality model], and first-party narration ' +
      'is present [Audio analysis]. Two comparable hand-craft cases were overturned.',
    aiRecommendation: 'overturn',
    aiReasoning:
      'Clean 9-year record + strong originality signals + present narration. The "mass-produced" ' +
      'classifier is a known false-positive trigger for stop-motion. Two comparable cases overturned.',
    comparables: [
      { id: 'A-1840', summary: 'Hand-drawn animation flagged as AI-generated', outcome: 'overturn' },
      { id: 'A-2055', summary: 'Claymation series flagged as mass-produced', outcome: 'overturn' },
    ],
    signals: [
      { id: 's1', label: 'Raw-footage match', source: 'Content ID', strength: 0.95, detail: 'On-set physical capture confirmed; not a re-upload.' },
      { id: 's2', label: 'Frame-by-frame variance', source: 'Originality model', strength: 0.88, detail: 'High inter-frame variance, inconsistent with batch generation.' },
      { id: 's3', label: 'First-party narration', source: 'Audio analysis', strength: 0.8, detail: 'Consistent single-narrator voiceprint across the catalogue.' },
      { id: 's4', label: 'Upload cadence', source: 'Channel history', strength: 0.6, detail: 'Slow, irregular cadence typical of hand-craft, not farming.' },
    ],
    draftReply:
      'Hi — we have restored monetization on your channel. Your stop-motion series was incorrectly ' +
      'flagged as mass-produced; our review confirmed it is original, hand-made work. We are sorry ' +
      'for the disruption and the delay in reaching a person. Here is what triggered the flag and how ' +
      'to avoid it next time …',
    hasGraphicContent: false,
  },
  {
    id: 'A-2304',
    creator: {
      name: 'DailyClips Digest',
      channel: '@dailyclipsdigest',
      tenureYears: 2,
      subscribers: 48000,
      priorValidStrikes: 1,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "reused / mass-produced content"',
    appealText:
      'I add commentary and editing to clips. I think this is transformative and should be monetized.',
    appealAgeLabel: '11 days open',
    confidence: 0.52,
    confidenceBand: 'Medium',
    risk: 'Medium',
    aiSummary:
      'Mixed signals. Some segments show original editing and added commentary [Audio analysis], but ' +
      'a meaningful share is near-duplicate reused footage [Content ID]. Transformative-use is a ' +
      'judgement call with no clear precedent on file. One prior valid strike.',
    aiRecommendation: 'escalate',
    aiReasoning:
      'Conflicting originality signals and an unresolved fair-use / transformative-use question. ' +
      'Below the confidence band for a T1 decision — route to T2 with the signal conflict noted.',
    comparables: [
      { id: 'A-1990', summary: 'Reaction channel — partial reuse, escalated for fair-use review', outcome: 'escalate' },
    ],
    signals: [
      { id: 's1', label: 'Added commentary', source: 'Audio analysis', strength: 0.55, detail: 'Original narration present over some segments.' },
      { id: 's2', label: 'Near-duplicate match', source: 'Content ID', strength: 0.6, detail: 'Substantial reused footage detected against source clips.' },
      { id: 's3', label: 'Edit transformation', source: 'Originality model', strength: 0.45, detail: 'Moderate edit distance; ambiguous transformative value.' },
    ],
    draftReply:
      'Hi — your appeal involves a fair-use judgement, so we have routed it to a specialist reviewer. ' +
      'We will follow up with a clear decision and reasoning shortly.',
    hasGraphicContent: false,
  },
  {
    id: 'A-2317',
    creator: {
      name: 'TrendRipper',
      channel: '@trendripper',
      tenureYears: 1,
      subscribers: 12000,
      priorValidStrikes: 3,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "mass-produced / re-uploaded content"',
    appealText: 'My content is original. Please restore monetization.',
    appealAgeLabel: '3 days open',
    confidence: 0.12, // confidence that it is a wrongful flag — low; AI is confident the flag is CORRECT
    confidenceBand: 'High',
    risk: 'High',
    aiSummary:
      'High-volume near-duplicate re-uploads of other creators\' content [Content ID], thin or absent ' +
      'transformation [Originality model], and three prior valid strikes [Channel history]. The flag ' +
      'appears correct; the appeal text is generic.',
    aiRecommendation: 'uphold',
    aiReasoning:
      'Strong duplicate-content match, no meaningful transformation, repeat valid strikes. The original ' +
      'demonetization is well-supported. Recommend uphold; monetization stays suspended.',
    comparables: [
      { id: 'A-1771', summary: 'Re-upload farm — upheld, repeat strikes', outcome: 'uphold' },
    ],
    signals: [
      { id: 's1', label: 'Duplicate-content match', source: 'Content ID', strength: 0.92, detail: 'Bulk near-duplicate matches against other channels.' },
      { id: 's2', label: 'Transformation score', source: 'Originality model', strength: 0.1, detail: 'Negligible edit distance from source material.' },
      { id: 's3', label: 'Prior valid strikes', source: 'Channel history', strength: 0.85, detail: 'Three upheld strikes in the last year.' },
    ],
    draftReply:
      'Hi — we reviewed your appeal. The demonetization is upheld: the content is largely re-uploaded ' +
      'from other creators with little transformation, and the channel has prior valid strikes. You ' +
      'retain the right to appeal again with additional evidence.',
    hasGraphicContent: false,
  },
]
```

- [ ] **Step 5: Run the test (expect PASS)**

Run: `npm test -- cases`
Expected: all 4 tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/types.ts src/data/cases.ts src/data/cases.test.ts
git commit -m "feat: domain types and three synthetic appeal cases"
```

---

### Task 3: The Zustand store (all decision logic)

**Files:**
- Create: `src/store/useDeskStore.ts`
- Test: `src/store/useDeskStore.test.ts`

**Interfaces:**
- Consumes: `INITIAL_CASES`, `REVIEWER` from `../data/cases`; types from `../types`.
- Produces a `useDeskStore` Zustand hook whose state/actions are:
  - State: `cases: (CreatorCase & { status: CaseStatus })[]`, `activeCaseId: string | null`, `view: 'queue' | 'case' | 'handback'`, `caseTab: 'dossier' | 'decision' | 'explanation'`, `shieldOn: boolean`, `revealedCaseIds: string[]`, `decisionLog: DecisionLogEntry[]`, `draftReady: boolean`, `reviewer: { name: string; tier: string }`, `handbackDone: boolean`.
  - Actions: `openCase(id: string): void`, `setCaseTab(tab): void`, `backToQueue(): void`, `toggleShield(): void`, `revealContent(caseId: string): void`, `decide(action: Disposition, rationale: string): void`, `markDraftReady(): void`, `sendReply(): void`, `completeHandback(): void`, `resetDemo(): void`.
  - Selectors (exported plain functions): `openCaseCount(state): number`, `activeCase(state): (CreatorCase & {status}) | null`.
  - Behavior contract:
    - `decide('overturn', r)` → sets active case `status='overturned'`, appends one log entry, sets `caseTab='explanation'`, keeps `view='case'`, resets `draftReady=false`.
    - `decide('uphold', r)` → `status='upheld'`, appends log, `view='queue'`, `activeCaseId=null`.
    - `decide('escalate', r)` → `status='escalated'`, appends log, `view='queue'`, `activeCaseId=null`.
    - `agreedWithAi` in the log = whether `action === activeCase.aiRecommendation`.
    - `sendReply()` → sets the active creator's `monetization='active'`, `view='handback'`.
    - `completeHandback()` → `handbackDone=true`, `view='queue'`, `activeCaseId=null`.
    - `resetDemo()` → restores the initial state deep-copied from `INITIAL_CASES`.

- [ ] **Step 1: Write the failing test**

`src/store/useDeskStore.test.ts`:
```ts
import { beforeEach } from 'vitest'
import { useDeskStore, openCaseCount } from './useDeskStore'

const s = () => useDeskStore.getState()

beforeEach(() => {
  s().resetDemo()
})

test('starts on the queue with three open cases', () => {
  expect(s().view).toBe('queue')
  expect(openCaseCount(s())).toBe(3)
})

test('opening a case sets the active id and the dossier tab', () => {
  s().openCase('A-2291')
  expect(s().activeCaseId).toBe('A-2291')
  expect(s().view).toBe('case')
  expect(s().caseTab).toBe('dossier')
})

test('overturn routes to the explanation tab and logs agreement with AI', () => {
  s().openCase('A-2291') // AI recommends overturn
  s().decide('overturn', 'Strong originality signals, clean record.')
  expect(s().caseTab).toBe('explanation')
  expect(s().view).toBe('case')
  const entry = s().decisionLog.at(-1)!
  expect(entry.caseId).toBe('A-2291')
  expect(entry.action).toBe('overturn')
  expect(entry.agreedWithAi).toBe(true)
  expect(entry.rationale).toContain('originality')
  expect(s().cases.find((c) => c.id === 'A-2291')!.status).toBe('overturned')
})

test('escalate returns to the queue and marks the case escalated', () => {
  s().openCase('A-2304')
  s().decide('escalate', 'Conflicting signals, fair-use question.')
  expect(s().view).toBe('queue')
  expect(s().activeCaseId).toBeNull()
  expect(s().cases.find((c) => c.id === 'A-2304')!.status).toBe('escalated')
  expect(openCaseCount(s())).toBe(2)
})

test('uphold marks the case upheld with no reinstatement', () => {
  s().openCase('A-2317')
  s().decide('uphold', 'Duplicate re-uploads, repeat strikes.')
  expect(s().cases.find((c) => c.id === 'A-2317')!.status).toBe('upheld')
  expect(s().cases.find((c) => c.id === 'A-2317')!.creator.monetization).toBe('suspended')
})

test('disagreeing with the AI is recorded in the log', () => {
  s().openCase('A-2291') // AI recommends overturn
  s().decide('escalate', 'I want a second opinion.')
  expect(s().decisionLog.at(-1)!.agreedWithAi).toBe(false)
})

test('sending a reply restores monetization and moves to the handback view', () => {
  s().openCase('A-2291')
  s().decide('overturn', 'Clean record.')
  s().markDraftReady()
  s().sendReply()
  expect(s().cases.find((c) => c.id === 'A-2291')!.creator.monetization).toBe('active')
  expect(s().view).toBe('handback')
})

test('shield is on by default; revealing content is logged once per case', () => {
  expect(s().shieldOn).toBe(true)
  s().revealContent('A-2291')
  expect(s().revealedCaseIds).toEqual(['A-2291'])
  s().revealContent('A-2291')
  expect(s().revealedCaseIds).toEqual(['A-2291']) // no duplicate
})

test('completing the handback returns to the queue', () => {
  s().openCase('A-2291')
  s().decide('overturn', 'Clean record.')
  s().markDraftReady()
  s().sendReply()
  s().completeHandback()
  expect(s().handbackDone).toBe(true)
  expect(s().view).toBe('queue')
})

test('resetDemo restores all three cases to open', () => {
  s().openCase('A-2317')
  s().decide('uphold', 'x')
  s().resetDemo()
  expect(openCaseCount(s())).toBe(3)
  expect(s().decisionLog).toHaveLength(0)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- useDeskStore`
Expected: FAIL — cannot resolve `./useDeskStore`.

- [ ] **Step 3: Implement the store**

`src/store/useDeskStore.ts`:
```ts
import { create } from 'zustand'
import { INITIAL_CASES, REVIEWER } from '../data/cases'
import type { CaseStatus, CreatorCase, DecisionLogEntry, Disposition } from '../types'

export type DeskCase = CreatorCase & { status: CaseStatus }
type View = 'queue' | 'case' | 'handback'
type CaseTab = 'dossier' | 'decision' | 'explanation'

interface DeskState {
  cases: DeskCase[]
  activeCaseId: string | null
  view: View
  caseTab: CaseTab
  shieldOn: boolean
  revealedCaseIds: string[]
  decisionLog: DecisionLogEntry[]
  draftReady: boolean
  handbackDone: boolean
  reviewer: { name: string; tier: string }
  openCase: (id: string) => void
  setCaseTab: (tab: CaseTab) => void
  backToQueue: () => void
  toggleShield: () => void
  revealContent: (caseId: string) => void
  decide: (action: Disposition, rationale: string) => void
  markDraftReady: () => void
  sendReply: () => void
  completeHandback: () => void
  resetDemo: () => void
}

function freshCases(): DeskCase[] {
  // Deep copy so resets never mutate the source data.
  return JSON.parse(JSON.stringify(INITIAL_CASES)).map((c: CreatorCase) => ({
    ...c,
    status: 'open' as CaseStatus,
  }))
}

const initial = {
  cases: freshCases(),
  activeCaseId: null as string | null,
  view: 'queue' as View,
  caseTab: 'dossier' as CaseTab,
  shieldOn: true,
  revealedCaseIds: [] as string[],
  decisionLog: [] as DecisionLogEntry[],
  draftReady: false,
  handbackDone: false,
  reviewer: { ...REVIEWER },
}

export const useDeskStore = create<DeskState>((set, get) => ({
  ...initial,

  openCase: (id) => set({ activeCaseId: id, view: 'case', caseTab: 'dossier' }),
  setCaseTab: (tab) => set({ caseTab: tab }),
  backToQueue: () => set({ view: 'queue', activeCaseId: null }),
  toggleShield: () => set((st) => ({ shieldOn: !st.shieldOn })),

  revealContent: (caseId) =>
    set((st) =>
      st.revealedCaseIds.includes(caseId)
        ? st
        : { revealedCaseIds: [...st.revealedCaseIds, caseId] },
    ),

  decide: (action, rationale) => {
    const st = get()
    const active = st.cases.find((c) => c.id === st.activeCaseId)
    if (!active) return
    const entry: DecisionLogEntry = {
      caseId: active.id,
      reviewer: st.reviewer.name,
      action,
      rationale,
      agreedWithAi: action === active.aiRecommendation,
      timestamp: new Date().toISOString(),
    }
    const status: CaseStatus =
      action === 'overturn' ? 'overturned' : action === 'uphold' ? 'upheld' : 'escalated'
    const cases = st.cases.map((c) => (c.id === active.id ? { ...c, status } : c))
    if (action === 'overturn') {
      set({ cases, decisionLog: [...st.decisionLog, entry], caseTab: 'explanation', draftReady: false })
    } else {
      set({ cases, decisionLog: [...st.decisionLog, entry], view: 'queue', activeCaseId: null })
    }
  },

  markDraftReady: () => set({ draftReady: true }),

  sendReply: () =>
    set((st) => ({
      cases: st.cases.map((c) =>
        c.id === st.activeCaseId ? { ...c, creator: { ...c.creator, monetization: 'active' } } : c,
      ),
      view: 'handback',
    })),

  completeHandback: () => set({ handbackDone: true, view: 'queue', activeCaseId: null }),

  resetDemo: () => set({ ...initial, cases: freshCases(), reviewer: { ...REVIEWER } }),
}))

export const openCaseCount = (st: DeskState): number =>
  st.cases.filter((c) => c.status === 'open').length

export const activeCase = (st: DeskState): DeskCase | null =>
  st.cases.find((c) => c.id === st.activeCaseId) ?? null
```

- [ ] **Step 4: Run the test (expect PASS)**

Run: `npm test -- useDeskStore`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/store/useDeskStore.ts src/store/useDeskStore.test.ts
git commit -m "feat: desk store with decision routing, log, shield, and reset"
```

---

### Task 4: App shell and view router

**Files:**
- Modify: `src/App.tsx`
- Create: `src/components/AppShell.tsx`
- Test: `src/components/AppShell.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore`, `openCaseCount` from store.
- Produces: `AppShell` (named export) rendering the top bar and `{children}`; `App` renders `AppShell` and switches body on `view` (`queue` → `<AppealQueue/>`, `case` → `<CaseWorkspace/>`, `handback` → `<Handback/>`). For this task, body switching can reference the three components as simple placeholders defined inline; later tasks replace them. To avoid rework, App imports the real components — so this task is committed together with at least placeholder files. Create minimal placeholder files now and flesh them out in their own tasks.

- [ ] **Step 1: Write the failing test**

`src/components/AppShell.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { AppShell } from './AppShell'

test('shell shows the brand, reviewer, and the open-case count', () => {
  render(<AppShell><div>body</div></AppShell>)
  expect(screen.getByText('TCS × YouTube')).toBeInTheDocument()
  expect(screen.getByText(/Maya R\./)).toBeInTheDocument()
  expect(screen.getByText(/Appeals in queue:/)).toHaveTextContent('3')
  expect(screen.getByText('body')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- AppShell`
Expected: FAIL — cannot resolve `./AppShell`.

- [ ] **Step 3: Create placeholder body components**

Create these three minimal files (each replaced in a later task):

`src/components/AppealQueue.tsx`:
```tsx
export function AppealQueue() {
  return <div>Appeal queue</div>
}
```

`src/components/CaseWorkspace.tsx`:
```tsx
export function CaseWorkspace() {
  return <div>Case workspace</div>
}
```

`src/components/Handback.tsx`:
```tsx
export function Handback() {
  return <div>Handback</div>
}
```

- [ ] **Step 4: Create `src/components/AppShell.tsx`**

```tsx
import type { ReactNode } from 'react'
import { useDeskStore, openCaseCount } from '../store/useDeskStore'

export function AppShell({ children }: { children: ReactNode }) {
  const reviewer = useDeskStore((s) => s.reviewer)
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const toggleShield = useDeskStore((s) => s.toggleShield)
  const resetDemo = useDeskStore((s) => s.resetDemo)
  const count = useDeskStore(openCaseCount)

  return (
    <div className="flex h-full flex-col bg-stone-50 text-stone-900">
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="font-extrabold tracking-tight">TCS</span>
          <span className="h-4 w-px bg-stone-300" />
          <span className="font-extrabold text-accent">× YouTube</span>
          <span className="ml-3 text-sm font-medium text-stone-500">Evidence Desk · Appeals</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-full bg-stone-100 px-3 py-1 font-medium">
            Appeals in queue: <b className="text-accent">{count}</b>
          </span>
          <button
            onClick={toggleShield}
            className={`rounded-md px-3 py-1 font-medium ${shieldOn ? 'bg-ok/10 text-ok' : 'bg-stone-100 text-stone-600'}`}
          >
            Well-being shield: {shieldOn ? 'ON' : 'OFF'}
          </button>
          <span className="text-stone-700">
            {reviewer.name} · <span className="text-stone-500">{reviewer.tier}</span>
          </span>
          <button onClick={resetDemo} className="rounded-md border border-stone-300 px-3 py-1 text-stone-600 hover:bg-stone-100">
            Reset demo
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  )
}
```

- [ ] **Step 5: Replace `src/App.tsx`**

```tsx
import { AppShell } from './components/AppShell'
import { AppealQueue } from './components/AppealQueue'
import { CaseWorkspace } from './components/CaseWorkspace'
import { Handback } from './components/Handback'
import { useDeskStore } from './store/useDeskStore'

export default function App() {
  const view = useDeskStore((s) => s.view)
  return (
    <AppShell>
      {view === 'queue' && <AppealQueue />}
      {view === 'case' && <CaseWorkspace />}
      {view === 'handback' && <Handback />}
    </AppShell>
  )
}
```

- [ ] **Step 6: Update the smoke test**

The old smoke test asserts a heading that no longer exists. Replace `src/smoke.test.tsx` body:
```tsx
import { render, screen } from '@testing-library/react'
import App from './App'

test('app renders the shell brand', () => {
  render(<App />)
  expect(screen.getByText('TCS × YouTube')).toBeInTheDocument()
})
```

- [ ] **Step 7: Run tests (expect PASS)**

Run: `npm test -- AppShell smoke`
Expected: both files pass.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: app shell, view router, and body placeholders"
```

---

### Task 5: Appeal queue (triage)

**Files:**
- Modify (replace placeholder): `src/components/AppealQueue.tsx`
- Test: `src/components/AppealQueue.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore` (`cases`, `openCase`).
- Produces: `AppealQueue` rendering one row per **open** case, sorted by risk (High→Low) then confidence band; clicking a row calls `openCase(id)`. Resolved cases (not `open`) are not shown in the active queue list.

- [ ] **Step 1: Write the failing test**

`src/components/AppealQueue.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppealQueue } from './AppealQueue'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => useDeskStore.getState().resetDemo())

test('lists the three open creators', () => {
  render(<AppealQueue />)
  expect(screen.getByText('Pip & Clay Studio')).toBeInTheDocument()
  expect(screen.getByText('DailyClips Digest')).toBeInTheDocument()
  expect(screen.getByText('TrendRipper')).toBeInTheDocument()
})

test('clicking a row opens that case', async () => {
  render(<AppealQueue />)
  await userEvent.click(screen.getByText('Pip & Clay Studio'))
  expect(useDeskStore.getState().activeCaseId).toBe('A-2291')
  expect(useDeskStore.getState().view).toBe('case')
})

test('resolved cases drop off the queue', () => {
  useDeskStore.getState().openCase('A-2317')
  useDeskStore.getState().decide('uphold', 'x')
  render(<AppealQueue />)
  expect(screen.queryByText('TrendRipper')).not.toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- AppealQueue`
Expected: FAIL — placeholder renders only "Appeal queue".

- [ ] **Step 3: Implement `src/components/AppealQueue.tsx`**

```tsx
import { useDeskStore } from '../store/useDeskStore'
import type { DeskCase } from '../store/useDeskStore'
import type { RiskLevel } from '../types'

const RISK_ORDER: Record<RiskLevel, number> = { High: 0, Medium: 1, Low: 2 }

function RiskBadge({ risk }: { risk: RiskLevel }) {
  const cls =
    risk === 'High' ? 'bg-accent/10 text-accent' : risk === 'Medium' ? 'bg-warn/10 text-warn' : 'bg-ok/10 text-ok'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${cls}`}>{risk} risk</span>
}

export function AppealQueue() {
  const cases = useDeskStore((s) => s.cases)
  const openCase = useDeskStore((s) => s.openCase)
  const open = cases
    .filter((c) => c.status === 'open')
    .sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || b.confidence - a.confidence)

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-1 text-xl font-extrabold">Appeal queue</h1>
      <p className="mb-4 text-sm text-stone-500">
        Sorted by risk, then confidence. AI proposes a disposition — you make the call.
      </p>
      <div className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {open.map((c: DeskCase) => (
          <button
            key={c.id}
            onClick={() => openCase(c.id)}
            className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-stone-50"
          >
            <div className="w-24 shrink-0 font-mono text-xs text-stone-400">{c.id}</div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{c.creator.name}</div>
              <div className="truncate text-sm text-stone-500">{c.flagReason}</div>
            </div>
            <RiskBadge risk={c.risk} />
            <div className="w-28 text-right text-sm">
              <div className="font-medium">{c.confidenceBand} conf.</div>
              <div className="text-xs text-stone-400">{c.appealAgeLabel}</div>
            </div>
            <div className="w-28 text-right text-sm font-semibold uppercase text-accent">
              AI: {c.aiRecommendation}
            </div>
          </button>
        ))}
        {open.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-stone-500">Queue clear — no open appeals.</div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run the test (expect PASS)**

Run: `npm test -- AppealQueue`
Expected: all 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/AppealQueue.tsx src/components/AppealQueue.test.tsx
git commit -m "feat: appeal queue triage list"
```

---

### Task 6: Case workspace shell + Evidence dossier + Well-being shield

**Files:**
- Modify (replace placeholder): `src/components/CaseWorkspace.tsx`
- Create: `src/components/EvidenceDossier.tsx`, `src/components/WellbeingShield.tsx`
- Test: `src/components/EvidenceDossier.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore`, `activeCase` selector.
- Produces:
  - `CaseWorkspace`: renders a tab bar (`Dossier` / `Decision` / `Explanation`) bound to `caseTab`/`setCaseTab`, a "← Back to queue" button (`backToQueue`), and the active tab's panel. The **Explanation** tab is disabled unless the active case status is `overturned`.
  - `EvidenceDossier`: three panes (Creator / Originality signals / The appeal) + the AI summary header. Hosts `WellbeingShield`.
  - `WellbeingShield`: given `hasGraphicContent` + global `shieldOn` + whether this case is revealed, shows a blurred/grayscale masked block with a "Reveal (logged)" button calling `revealContent(caseId)`. When the case has no graphic content, it shows a neutral "no sensitive media" note.

- [ ] **Step 1: Write the failing test**

`src/components/EvidenceDossier.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EvidenceDossier } from './EvidenceDossier'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
})

test('shows the AI summary and the three panes', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Creator')).toBeInTheDocument()
  expect(screen.getByText('Originality signals')).toBeInTheDocument()
  expect(screen.getByText('The appeal')).toBeInTheDocument()
  expect(screen.getByText(/AI-assembled summary/i)).toBeInTheDocument()
})

test('renders each originality signal with its source', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Raw-footage match')).toBeInTheDocument()
  expect(screen.getByText(/Content ID/)).toBeInTheDocument()
})

test('signals cite their source label so claims are traceable', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Frame-by-frame variance')).toBeInTheDocument()
  expect(screen.getByText('Originality model')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- EvidenceDossier`
Expected: FAIL — cannot resolve `./EvidenceDossier`.

- [ ] **Step 3: Create `src/components/WellbeingShield.tsx`**

```tsx
import { useDeskStore } from '../store/useDeskStore'
import type { DeskCase } from '../store/useDeskStore'

export function WellbeingShield({ activeCase }: { activeCase: DeskCase }) {
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const revealed = useDeskStore((s) => s.revealedCaseIds.includes(activeCase.id))
  const reveal = useDeskStore((s) => s.revealContent)

  if (!activeCase.hasGraphicContent) {
    return (
      <div className="rounded-md border border-stone-200 bg-stone-50 p-3 text-xs text-stone-500">
        No sensitive media in this case. Audio rendered as transcript by default.
      </div>
    )
  }

  const masked = shieldOn && !revealed
  return (
    <div className="overflow-hidden rounded-md border border-stone-200">
      <div className={`flex h-28 items-center justify-center bg-stone-800 text-stone-100 ${masked ? 'blur-md grayscale' : ''}`}>
        flagged content preview
      </div>
      <div className="flex items-center justify-between gap-2 bg-stone-50 px-3 py-2 text-xs">
        <span className="text-stone-500">{masked ? 'Shielded (blur + grayscale)' : 'Revealed — logged'}</span>
        {masked && (
          <button onClick={() => reveal(activeCase.id)} className="rounded bg-warn/10 px-2 py-1 font-semibold text-warn">
            Reveal (logged)
          </button>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/components/EvidenceDossier.tsx`**

```tsx
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { WellbeingShield } from './WellbeingShield'

function Bar({ strength }: { strength: number }) {
  return (
    <div className="h-2 w-full rounded bg-stone-100">
      <div className="h-2 rounded bg-accent" style={{ width: `${Math.round(strength * 100)}%` }} />
    </div>
  )
}

export function EvidenceDossier() {
  const c = useDeskStore(selectActiveCase)
  if (!c) return null
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-accent">AI-assembled summary</div>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{c.aiSummary}</p>
      </div>

      <WellbeingShield activeCase={c} />

      <div className="grid grid-cols-3 gap-4">
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">Creator</h3>
          <div className="text-sm font-semibold">{c.creator.name}</div>
          <div className="text-xs text-stone-500">{c.creator.channel}</div>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Tenure</dt><dd>{c.creator.tenureYears} yrs</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Subscribers</dt><dd>{c.creator.subscribers.toLocaleString()}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Valid strikes</dt><dd>{c.creator.priorValidStrikes}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Monetization</dt><dd className={c.creator.monetization === 'active' ? 'text-ok' : 'text-accent'}>{c.creator.monetization}</dd></div>
          </dl>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-stone-500">Originality signals</h3>
          <ul className="space-y-3">
            {c.signals.map((sig) => (
              <li key={sig.id}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">{sig.label}</span>
                  <span className="text-xs text-stone-400">{sig.source}</span>
                </div>
                <Bar strength={sig.strength} />
                <p className="mt-1 text-xs text-stone-500">{sig.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">The appeal</h3>
          <p className="text-sm leading-relaxed text-stone-700">“{c.appealText}”</p>
          <div className="mt-3 text-xs text-stone-400">Open: {c.appealAgeLabel}</div>
        </section>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Implement `src/components/CaseWorkspace.tsx`**

```tsx
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { EvidenceDossier } from './EvidenceDossier'
import { DecisionPanel } from './DecisionPanel'
import { ExplanationComposer } from './ExplanationComposer'

const TABS = [
  { id: 'dossier', label: 'Dossier' },
  { id: 'decision', label: 'Decision' },
  { id: 'explanation', label: 'Explanation' },
] as const

export function CaseWorkspace() {
  const c = useDeskStore(selectActiveCase)
  const caseTab = useDeskStore((s) => s.caseTab)
  const setCaseTab = useDeskStore((s) => s.setCaseTab)
  const backToQueue = useDeskStore((s) => s.backToQueue)
  if (!c) return null
  const explanationEnabled = c.status === 'overturned'

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={backToQueue} className="text-sm text-stone-500 hover:text-stone-800">← Back to queue</button>
        <div className="font-mono text-xs text-stone-400">Case {c.id}</div>
      </div>
      <div className="mb-4 flex gap-1 border-b border-stone-200">
        {TABS.map((t) => {
          const disabled = t.id === 'explanation' && !explanationEnabled
          const active = caseTab === t.id
          return (
            <button
              key={t.id}
              disabled={disabled}
              onClick={() => setCaseTab(t.id)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
                active ? 'border-accent text-accent' : 'border-transparent text-stone-500'
              } ${disabled ? 'cursor-not-allowed opacity-40' : 'hover:text-stone-800'}`}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      {caseTab === 'dossier' && <EvidenceDossier />}
      {caseTab === 'decision' && <DecisionPanel />}
      {caseTab === 'explanation' && explanationEnabled && <ExplanationComposer />}
    </div>
  )
}
```

Note: `DecisionPanel` and `ExplanationComposer` are created in Tasks 7 and 8. To keep this task's tests green in isolation, also create minimal placeholders now:

`src/components/DecisionPanel.tsx`:
```tsx
export function DecisionPanel() {
  return <div>Decision panel</div>
}
```

`src/components/ExplanationComposer.tsx`:
```tsx
export function ExplanationComposer() {
  return <div>Explanation composer</div>
}
```

- [ ] **Step 6: Run the test (expect PASS)**

Run: `npm test -- EvidenceDossier`
Expected: all 3 tests pass.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: case workspace tabs, evidence dossier, well-being shield"
```

---

### Task 7: Decision panel

**Files:**
- Modify (replace placeholder): `src/components/DecisionPanel.tsx`
- Test: `src/components/DecisionPanel.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore`, `activeCase`; calls `decide(action, rationale)`.
- Produces: `DecisionPanel` showing the AI recommendation + confidence + reasoning + comparable cases, a required rationale text input, and three buttons (Overturn / Uphold / Escalate). A button is disabled until the rationale input is non-empty (trimmed). Clicking a button calls `decide(action, rationale)`.

- [ ] **Step 1: Write the failing test**

`src/components/DecisionPanel.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DecisionPanel } from './DecisionPanel'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
})

test('shows the AI recommendation and confidence', () => {
  render(<DecisionPanel />)
  expect(screen.getByText(/Overturn the flag/i)).toBeInTheDocument()
  expect(screen.getByText(/0\.91/)).toBeInTheDocument()
})

test('action buttons are disabled until a rationale is entered', async () => {
  render(<DecisionPanel />)
  const overturn = screen.getByRole('button', { name: /^Overturn$/i })
  expect(overturn).toBeDisabled()
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Clean record, strong signals.')
  expect(overturn).toBeEnabled()
})

test('clicking Overturn commits the decision with the rationale', async () => {
  render(<DecisionPanel />)
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Clean record, strong signals.')
  await userEvent.click(screen.getByRole('button', { name: /^Overturn$/i }))
  const entry = useDeskStore.getState().decisionLog.at(-1)!
  expect(entry.action).toBe('overturn')
  expect(entry.rationale).toBe('Clean record, strong signals.')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- DecisionPanel`
Expected: FAIL — placeholder renders only "Decision panel".

- [ ] **Step 3: Implement `src/components/DecisionPanel.tsx`**

```tsx
import { useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import type { Disposition } from '../types'

const REC_LABEL: Record<Disposition, string> = {
  overturn: 'Overturn the flag',
  uphold: 'Uphold the flag',
  escalate: 'Escalate for deeper review',
}

export function DecisionPanel() {
  const c = useDeskStore(selectActiveCase)
  const decide = useDeskStore((s) => s.decide)
  const [rationale, setRationale] = useState('')
  if (!c) return null
  const ready = rationale.trim().length > 0

  const act = (action: Disposition) => decide(action, rationale.trim())

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-2 rounded-xl border border-stone-200 bg-white p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-accent">AI recommendation</div>
        <div className="mt-1 text-lg font-extrabold">
          {REC_LABEL[c.aiRecommendation]} — confidence {c.confidence.toFixed(2)}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-stone-700">{c.aiReasoning}</p>
        <div className="mt-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-stone-500">Comparable past cases</div>
          <ul className="space-y-1 text-sm">
            {c.comparables.map((cmp) => (
              <li key={cmp.id} className="flex justify-between rounded bg-stone-50 px-3 py-2">
                <span className="text-stone-600">{cmp.summary}</span>
                <span className="font-semibold uppercase text-stone-400">{cmp.outcome}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-stone-500">Your decision</div>
        <p className="mt-1 text-xs text-stone-500">AI proposes — you decide. A rationale is required and logged.</p>
        <input
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
          placeholder="one-line rationale (required)"
          className="mt-3 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <div className="mt-3 flex flex-col gap-2">
          <button disabled={!ready} onClick={() => act('overturn')} className="rounded-md bg-ok px-3 py-2 text-sm font-bold text-white disabled:opacity-40">Overturn</button>
          <button disabled={!ready} onClick={() => act('uphold')} className="rounded-md bg-accent px-3 py-2 text-sm font-bold text-white disabled:opacity-40">Uphold</button>
          <button disabled={!ready} onClick={() => act('escalate')} className="rounded-md bg-warn px-3 py-2 text-sm font-bold text-white disabled:opacity-40">Escalate</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run the test (expect PASS)**

Run: `npm test -- DecisionPanel`
Expected: all 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/DecisionPanel.tsx src/components/DecisionPanel.test.tsx
git commit -m "feat: decision panel with required rationale and human action"
```

---

### Task 8: Explanation composer (with the send guardrail)

**Files:**
- Modify (replace placeholder): `src/components/ExplanationComposer.tsx`
- Test: `src/components/ExplanationComposer.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore`, `activeCase`; calls `markDraftReady()`, `sendReply()`.
- Produces: `ExplanationComposer` showing the AI-drafted reply in an editable `<textarea>` seeded from `c.draftReply`. "Approve & send" is disabled until the reviewer either edits the text (changes it from the seed) or clicks an "I've read this draft" acknowledge button. Either path calls `markDraftReady()`; editing also implies ready. Clicking "Approve & send" calls `sendReply()`.

- [ ] **Step 1: Write the failing test**

`src/components/ExplanationComposer.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExplanationComposer } from './ExplanationComposer'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
  useDeskStore.getState().decide('overturn', 'Clean record.')
})

test('seeds the textarea with the AI draft', () => {
  render(<ExplanationComposer />)
  expect(screen.getByRole('textbox')).toHaveValue(expect.stringContaining('restored monetization'))
})

test('send is blocked until the draft is read or edited', async () => {
  render(<ExplanationComposer />)
  const send = screen.getByRole('button', { name: /Approve & send/i })
  expect(send).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  expect(send).toBeEnabled()
})

test('editing the draft also unlocks send', async () => {
  render(<ExplanationComposer />)
  await userEvent.type(screen.getByRole('textbox'), ' Thank you.')
  expect(screen.getByRole('button', { name: /Approve & send/i })).toBeEnabled()
})

test('approve & send moves to the handback and restores monetization', async () => {
  render(<ExplanationComposer />)
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  await userEvent.click(screen.getByRole('button', { name: /Approve & send/i }))
  expect(useDeskStore.getState().view).toBe('handback')
  expect(useDeskStore.getState().cases.find((c) => c.id === 'A-2291')!.creator.monetization).toBe('active')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ExplanationComposer`
Expected: FAIL — placeholder renders only "Explanation composer".

- [ ] **Step 3: Implement `src/components/ExplanationComposer.tsx`**

```tsx
import { useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'

export function ExplanationComposer() {
  const c = useDeskStore(selectActiveCase)
  const draftReady = useDeskStore((s) => s.draftReady)
  const markDraftReady = useDeskStore((s) => s.markDraftReady)
  const sendReply = useDeskStore((s) => s.sendReply)
  const [text, setText] = useState(c?.draftReply ?? '')
  const [edited, setEdited] = useState(false)
  if (!c) return null

  const canSend = draftReady || edited

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-accent">Draft reply to creator</div>
        <p className="mt-1 text-xs text-stone-500">AI drafts; you edit and sign. No reply is sent unread.</p>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (e.target.value !== c.draftReply) setEdited(true)
          }}
          rows={8}
          className="mt-3 w-full rounded-md border border-stone-300 p-3 text-sm leading-relaxed outline-none focus:border-accent"
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={markDraftReady}
            className="rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-600 hover:bg-stone-100"
          >
            I've read this draft
          </button>
          <button
            disabled={!canSend}
            onClick={sendReply}
            className="rounded-md bg-ok px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            Approve &amp; send
          </button>
          {!canSend && <span className="text-xs text-stone-400">Read or edit the draft to enable sending.</span>}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run the test (expect PASS)**

Run: `npm test -- ExplanationComposer`
Expected: all 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/ExplanationComposer.tsx src/components/ExplanationComposer.test.tsx
git commit -m "feat: explanation composer with read-or-edit send guardrail"
```

---

### Task 9: Handback (queue-shrink counter)

**Files:**
- Modify (replace placeholder): `src/components/Handback.tsx`
- Test: `src/components/Handback.test.tsx`

**Interfaces:**
- Consumes: `useDeskStore`, `activeCase`; calls `completeHandback()`.
- Produces: `Handback` showing three steps — (1) tag the false-positive pattern (a text input pre-filled with a suggested tag), (2) propose a rule (a "Propose rule (human sign-off)" button that reveals a confirmation), (3) an animated queue-shrink projection. A "Done — back to queue" button calls `completeHandback()`. The projection block must include the text "illustrative simulation".

- [ ] **Step 1: Write the failing test**

`src/components/Handback.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Handback } from './Handback'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
  useDeskStore.getState().decide('overturn', 'Clean record.')
  useDeskStore.getState().markDraftReady()
  useDeskStore.getState().sendReply()
})

test('shows the three handback steps and the illustrative-simulation label', () => {
  render(<Handback />)
  expect(screen.getByText(/Tag the pattern/i)).toBeInTheDocument()
  expect(screen.getByText(/Propose a rule/i)).toBeInTheDocument()
  expect(screen.getByText(/illustrative simulation/i)).toBeInTheDocument()
})

test('proposing a rule reveals the sign-off confirmation', async () => {
  render(<Handback />)
  await userEvent.click(screen.getByRole('button', { name: /Propose rule/i }))
  expect(screen.getByText(/rule candidate queued/i)).toBeInTheDocument()
})

test('done returns to the queue', async () => {
  render(<Handback />)
  await userEvent.click(screen.getByRole('button', { name: /back to queue/i }))
  expect(useDeskStore.getState().view).toBe('queue')
  expect(useDeskStore.getState().handbackDone).toBe(true)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Handback`
Expected: FAIL — placeholder renders only "Handback".

- [ ] **Step 3: Implement `src/components/Handback.tsx`**

```tsx
import { useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'

export function Handback() {
  const c = useDeskStore(selectActiveCase)
  const completeHandback = useDeskStore((s) => s.completeHandback)
  const [tag, setTag] = useState('hand-made stop-motion read as mass-produced')
  const [proposed, setProposed] = useState(false)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-extrabold">Turn the mistake into a rule</h1>
        <p className="text-sm text-stone-500">
          {c ? `Case ${c.id} confirmed as a false positive. ` : ''}We are paid to make our own queue smaller.
        </p>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-stone-500">1 · Tag the pattern</div>
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-stone-500">2 · Propose a rule</div>
        {!proposed ? (
          <button onClick={() => setProposed(true)} className="mt-2 rounded-md bg-accent px-3 py-2 text-sm font-bold text-white">
            Propose rule (human sign-off)
          </button>
        ) : (
          <p className="mt-2 rounded-md bg-ok/10 px-3 py-2 text-sm font-medium text-ok">
            Rule candidate queued for sign-off: “{tag}”.
          </p>
        )}
      </section>

      <section className="rounded-xl border border-accent/30 bg-accent/5 p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-accent">3 · Projected queue shrink</div>
        <div className="mt-2 flex items-end gap-4">
          <div className="text-4xl font-extrabold text-accent tabular-nums">−18%</div>
          <div className="flex-1">
            <div className="h-3 w-full rounded bg-stone-100">
              <div className="h-3 rounded bg-accent transition-all duration-700" style={{ width: proposed ? '82%' : '100%' }} />
            </div>
            <div className="mt-1 text-xs text-stone-500">Projected appeals from this pattern, next quarter — illustrative simulation.</div>
          </div>
        </div>
      </section>

      <button onClick={completeHandback} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">
        Done — back to queue
      </button>
    </div>
  )
}
```

- [ ] **Step 4: Run the test (expect PASS)**

Run: `npm test -- Handback`
Expected: all 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/Handback.tsx src/components/Handback.test.tsx
git commit -m "feat: handback with rule proposal and queue-shrink projection"
```

---

### Task 10: End-to-end wiring check, build, and README

**Files:**
- Create: `README.md`
- Test: `src/e2e.test.tsx`

**Interfaces:**
- Consumes: the whole app via `App`.
- Produces: a full-flow integration test proving the hero arc works through the real UI, plus a clean `tsc` build and a short README for presenters.

- [ ] **Step 1: Write the failing end-to-end test**

`src/e2e.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { useDeskStore } from './store/useDeskStore'

beforeEach(() => useDeskStore.getState().resetDemo())

test('hero arc: queue → overturn → reply → handback → queue with one fewer case', async () => {
  render(<App />)
  // queue
  await userEvent.click(screen.getByText('Pip & Clay Studio'))
  // dossier → decision tab
  await userEvent.click(screen.getByRole('button', { name: /^Decision$/i }))
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Strong originality signals.')
  await userEvent.click(screen.getByRole('button', { name: /^Overturn$/i }))
  // explanation composer (auto-selected tab)
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  await userEvent.click(screen.getByRole('button', { name: /Approve & send/i }))
  // handback
  await userEvent.click(screen.getByRole('button', { name: /back to queue/i }))
  // back on the queue, hero case resolved
  expect(screen.queryByText('Pip & Clay Studio')).not.toBeInTheDocument()
  expect(screen.getByText('DailyClips Digest')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails or passes**

Run: `npm test -- e2e`
Expected: PASS if Tasks 4–9 are complete. If it fails, fix the wiring (most likely a tab label or button-name mismatch) before continuing — do not edit the test to match a bug.

- [ ] **Step 3: Run the full test suite and the type build**

Run: `npm test`
Expected: all test files pass.

Run: `npm run build`
Expected: `tsc -b` reports no errors and Vite writes `dist/`.

- [ ] **Step 4: Write `README.md`**

```markdown
# UC2 Evidence Desk — Appeals Review (Prototype)

Interactive demo of a reviewer console for **wrongly-flagged creator appeals**.
AI assembles the case; a person decides; the creator gets a human reply; the mistake becomes a rule.

> Demo prototype. All creators, content, signals, and metrics are **synthetic**. No live AI, no network calls.

## Run

```bash
npm install
npm run dev      # open the printed localhost URL
npm test         # run the test suite
npm run build    # type-check + production build
```

## The demo arc (4–6 min)

1. **Queue** — three appeals sorted by risk/confidence.
2. **Pip & Clay Studio (A-2291)** — the hero: overturn → write the human reply → handback turns it into a rule.
3. **DailyClips Digest (A-2304)** — the hard one: escalate to T2 (proves it isn't rubber-stamping).
4. **TrendRipper (A-2317)** — the bad actor: uphold (proves it isn't "approve everything").

Use **Reset demo** (top bar) to start over. Toggle the **well-being shield** to show exposure controls.
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "test: end-to-end hero arc; add README and build check"
```

---

## Self-Review

**Spec coverage check:**
- Purpose / thesis "AI sorts and proposes, people decide" → Decision panel (Task 7) requires a human click + rationale; `agreedWithAi` logged in store (Task 3). ✓
- Interactive P1, no live LLM, synthetic data → Task 2 data, Global Constraints. ✓
- React+Vite+TS+Tailwind+Zustand, in-memory reversible, reset → Tasks 1, 3. ✓
- 3 cases (overturn/escalate/uphold) → Task 2; verified by test. ✓
- App shell (brand, reviewer+tier, queue counter, shield master toggle, reset) → Task 4. ✓
- Appeal queue (sorted, badges, SLA age, AI disposition, click→open) → Task 5. ✓
- Evidence dossier (3 panes, AI summary citing signals, signal sources) → Task 6. ✓
- Well-being shield (blur/grayscale, transcript note, logged reveal, default ON) → Tasks 3, 6. ✓
- Decision panel (rec+confidence+reasoning+comparables, required rationale, 3 actions) → Task 7. ✓
- Explanation composer (editable draft, read-or-edit guardrail, restores monetization) → Tasks 3, 8. ✓
- Handback (tag → propose rule w/ sign-off → animated shrink, "illustrative simulation") → Task 9. ✓
- Testing scope (routing, log/reversibility, composer guardrail, queue counter) → Tasks 3, 7, 8, 10. ✓
- Design rules (name on every call, reversible, no silent auto-reject, confidence routes) → Tasks 3, 7, 8. ✓

**Placeholder scan:** Intentional code placeholders (`DecisionPanel`, `ExplanationComposer`, `CaseWorkspace`, queue/handback) are each created in Task 4/6 and replaced in their own task with full code — no "TBD"/"implement later" left in final deliverables. ✓

**Type consistency:** `Disposition`, `CaseStatus`, `DeskCase`, selectors `openCaseCount`/`activeCase`, and actions (`openCase`, `setCaseTab`, `decide`, `markDraftReady`, `sendReply`, `completeHandback`, `revealContent`, `resetDemo`) are defined in Tasks 2–3 and used with the same names/signatures in Tasks 4–10. ✓

No gaps found.
