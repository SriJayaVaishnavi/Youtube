import { useDeskStore } from '../store/useDeskStore'
import type { DeskCase } from '../store/useDeskStore'
import type { RiskLevel } from '../types'
import { Avatar, Meter, RiskBadge, DispositionPill } from './ui'
import { routeFor } from '../lib/routing'

const RISK_ORDER: Record<RiskLevel, number> = { High: 0, Medium: 1, Low: 2 }
const RISK_SPINE: Record<RiskLevel, string> = {
  High: 'bg-accent',
  Medium: 'bg-warn',
  Low: 'bg-ok',
}

function QueueRow({ c, index, onOpen }: { c: DeskCase; index: number; onOpen: (id: string) => void }) {
  return (
    <button
      onClick={() => onOpen(c.id)}
      style={{ animationDelay: `${index * 70}ms` }}
      className="group relative flex w-full animate-fade-up items-center gap-5 px-5 py-4 text-left transition-colors hover:bg-page/70 focus:outline-none focus-visible:bg-page"
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${RISK_SPINE[c.risk]} opacity-70`} />
      <Avatar name={c.creator.name} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-faint tnum">{c.id}</span>
          <div className="truncate font-display text-[15px] font-bold tracking-tight">{c.creator.name}</div>
          <span className="truncate text-xs text-faint">{c.creator.channel}</span>
        </div>
        <div className="mt-0.5 truncate text-[13px] text-muted">{c.flagReason}</div>
      </div>

      <div className="hidden w-36 shrink-0 lg:block">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-faint">{c.confidenceBand} confidence</span>
          <span className="tnum text-faint">{Math.round(c.confidence * 100)}%</span>
        </div>
        <Meter value={c.confidence} bars={20} tone={c.risk === 'High' ? 'accent' : 'ink'} />
        <div className="mt-1 text-[10px] font-semibold text-faint">→ {routeFor(c.confidence).lane} · {routeFor(c.confidence).tier}</div>
      </div>

      <div className="flex w-32 shrink-0 flex-col items-end gap-1.5">
        <RiskBadge risk={c.risk} />
        <span className="text-[11px] text-faint">{c.appealAgeLabel}</span>
      </div>

      <div className="flex w-28 shrink-0 items-center justify-end gap-2">
        <DispositionPill d={c.aiRecommendation} prefix="AI" />
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0 text-line transition-all group-hover:translate-x-0.5 group-hover:text-muted"
        >
          <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </button>
  )
}

export function AppealQueue() {
  const cases = useDeskStore((s) => s.cases)
  const openCase = useDeskStore((s) => s.openCase)
  const open = cases
    .filter((c) => c.status === 'open')
    .sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || b.confidence - a.confidence)

  const oldest = open.reduce((max, c) => Math.max(max, parseInt(c.appealAgeLabel, 10) || 0), 0)

  return (
    <div className="w-full">
      <header className="mb-6 flex items-end justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted shadow-card ring-1 ring-line">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Appeals · Wrongly-flagged creators
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Appeal queue</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            AI sorts and proposes a disposition. You decide — every call is yours, signed, and logged.
          </p>
        </div>
        <div className="hidden text-right sm:block">
          <div className="font-display text-4xl font-extrabold tabular-nums text-ink">{open.length}</div>
          <div className="text-xs font-medium text-faint">open · oldest {oldest} days</div>
        </div>
      </header>

      <div className="mb-2 flex items-center gap-3 px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
        <span>Sorted by risk, then confidence</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-white shadow-card">
        {open.map((c, i) => (
          <QueueRow key={c.id} c={c} index={i} onOpen={openCase} />
        ))}
        {open.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-ok/10 text-ok">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
                <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
              </svg>
            </div>
            <div className="font-display text-lg font-bold">You're all caught up</div>
            <p className="text-sm text-muted">No open appeals in the Tier 1 queue right now.</p>
          </div>
        )}
      </div>
    </div>
  )
}
