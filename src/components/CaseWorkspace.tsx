import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { EvidenceDossier } from './EvidenceDossier'
import { DecisionPanel } from './DecisionPanel'
import { ExplanationComposer } from './ExplanationComposer'
import { HitlBar } from './HitlBar'
import { Avatar, RiskBadge } from './ui'
import { routeFor } from '../lib/routing'
import type { CaseStatus } from '../types'

const TABS = [
  { id: 'dossier', label: 'Dossier' },
  { id: 'decision', label: 'Decision' },
  { id: 'explanation', label: 'Explanation' },
] as const

const STATUS_TONE: Record<CaseStatus, string> = {
  open: 'bg-ink/5 text-muted ring-line',
  overturned: 'bg-ok/10 text-ok ring-ok/20',
  upheld: 'bg-ink/10 text-ink ring-ink/15',
  escalated: 'bg-warn/10 text-warn ring-warn/20',
}

export function CaseWorkspace() {
  const c = useDeskStore(selectActiveCase)
  const caseTab = useDeskStore((s) => s.caseTab)
  const setCaseTab = useDeskStore((s) => s.setCaseTab)
  const backToQueue = useDeskStore((s) => s.backToQueue)
  if (!c) return null
  const explanationEnabled = c.status === 'overturned'
  const route = routeFor(c.confidence)
  const hitlStep = caseTab === 'explanation' ? 3 : caseTab === 'decision' ? 2 : 1

  return (
    <div className="w-full animate-fade-in">
      <button
        onClick={backToQueue}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Back to queue
      </button>

      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <Avatar name={c.creator.name} size="lg" />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight">{c.creator.name}</h1>
              <span className="font-mono text-xs text-faint tnum">{c.id}</span>
            </div>
            <div className="text-sm text-muted">{c.creator.channel} · {c.flagReason}</div>
            <div className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-accent/5 px-2.5 py-1 text-[11px] font-medium text-muted ring-1 ring-accent/15">
              <svg viewBox="0 0 24 24" className="h-3 w-3 fill-accent"><path d="M1 21h22L12 2z" /></svg>
              Auto-flagged by classifier · appeal auto-denied in 1.2s · now in front of a human
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex flex-col items-end rounded-lg bg-page px-3 py-1.5 text-right ring-1 ring-line"
            title="Confidence decides who: which lane and tier this appeal is routed to"
          >
            <span className="text-[10px] font-bold uppercase tracking-wide text-faint">{route.note} → routed to</span>
            <span className="text-[12px] font-bold text-ink">{route.lane} · {route.tier}</span>
          </span>
          <RiskBadge risk={c.risk} />
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ${STATUS_TONE[c.status]}`}>
            {c.status}
          </span>
        </div>
      </header>

      <HitlBar active={hitlStep} />

      <div className="mb-5 flex gap-1 border-b border-line">
        {TABS.map((t) => {
          const disabled = t.id === 'explanation' && !explanationEnabled
          const active = caseTab === t.id
          return (
            <button
              key={t.id}
              disabled={disabled}
              onClick={() => setCaseTab(t.id)}
              title={disabled ? 'Unlocks after you decide on the case' : undefined}
              className={`relative -mb-px inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                active ? 'border-accent text-ink' : 'border-transparent text-faint'
              } ${disabled ? 'cursor-not-allowed opacity-50' : 'hover:text-ink'}`}
            >
              {disabled && (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden>
                  <path d="M12 1a5 5 0 00-5 5v3H5v13h14V9h-2V6a5 5 0 00-5-5zm3 8H9V6a3 3 0 016 0v3z" />
                </svg>
              )}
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
