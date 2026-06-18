import { create } from 'zustand'
import { INITIAL_CASES, REVIEWER } from '../data/cases'
import type { CaseStatus, CreatorCase, DecisionLogEntry, Disposition } from '../types'

export type DeskCase = CreatorCase & { status: CaseStatus }
type View = 'queue' | 'case' | 'handback' | 'resolved' | 'insights'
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
  aiCalls: number
  aiTokens: number
  recordAi: (tokens: number) => void
  openCase: (id: string) => void
  setCaseTab: (tab: CaseTab) => void
  backToQueue: () => void
  showResolved: () => void
  showInsights: () => void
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
  aiCalls: 0,
  aiTokens: 0,
}

export const useDeskStore = create<DeskState>((set, get) => ({
  ...initial,

  recordAi: (tokens) => set((st) => ({ aiCalls: st.aiCalls + 1, aiTokens: st.aiTokens + tokens })),

  openCase: (id) => set({ activeCaseId: id, view: 'case', caseTab: 'dossier' }),
  setCaseTab: (tab) => set({ caseTab: tab }),
  backToQueue: () => set({ view: 'queue', activeCaseId: null }),
  showResolved: () => set({ view: 'resolved', activeCaseId: null }),
  showInsights: () => set({ view: 'insights', activeCaseId: null }),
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
      // Stay in the workspace and jump to the explanation composer (view is
      // already 'case'; set it explicitly so the branch is self-contained).
      set({ cases, decisionLog: [...st.decisionLog, entry], view: 'case', caseTab: 'explanation', draftReady: false })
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

  // `...initial` restores scalar/flag state; cases + reviewer are rebuilt from
  // source so a reset never reuses (and thus never mutates) the seed objects.
  resetDemo: () => set({ ...initial, cases: freshCases(), reviewer: { ...REVIEWER } }),
}))

export const openCaseCount = (st: DeskState): number =>
  st.cases.filter((c) => c.status === 'open').length

export const activeCase = (st: DeskState): DeskCase | null =>
  st.cases.find((c) => c.id === st.activeCaseId) ?? null
