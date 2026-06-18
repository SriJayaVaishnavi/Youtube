import { useDeskStore } from '../store/useDeskStore'
import { Meter, Card, SectionLabel } from './ui'
import type { Disposition } from '../types'

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <Card className="p-5">
      <SectionLabel>{label}</SectionLabel>
      <div className={`mt-2 font-display text-4xl font-extrabold tabular-nums ${accent ? 'text-accent' : 'text-ink'}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-faint">{sub}</div>}
    </Card>
  )
}

export function InsightsView() {
  const cases = useDeskStore((s) => s.cases)
  const log = useDeskStore((s) => s.decisionLog)
  const reveals = useDeskStore((s) => s.revealedCaseIds.length)

  const open = cases.filter((c) => c.status === 'open').length
  const resolved = cases.length - open
  const decided = log.length
  const counts: Record<Disposition, number> = { overturn: 0, uphold: 0, escalate: 0 }
  log.forEach((e) => (counts[e.action] += 1))
  const agreed = log.filter((e) => e.agreedWithAi).length
  const agreementRate = decided ? Math.round((agreed / decided) * 100) : 0
  const maxCount = Math.max(1, counts.overturn, counts.uphold, counts.escalate)

  const breakdown: { d: Disposition; tone: 'ok' | 'ink' | 'warn' }[] = [
    { d: 'overturn', tone: 'ok' },
    { d: 'uphold', tone: 'ink' },
    { d: 'escalate', tone: 'warn' },
  ]

  return (
    <div className="w-full animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Insights</h1>
        <p className="mt-1 text-sm text-muted">Your decisions this session. Illustrative — figures reset with the walkthrough.</p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Open in queue" value={String(open)} sub="awaiting a decision" accent />
        <StatCard label="Resolved" value={String(resolved)} sub="closed this session" />
        <StatCard label="Decisions made" value={String(decided)} sub="each signed & logged" />
        <StatCard label="Agreement with AI" value={`${agreementRate}%`} sub={`${agreed} of ${decided} matched the proposal`} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionLabel>Disposition breakdown</SectionLabel>
          <div className="mt-4 space-y-4">
            {breakdown.map(({ d, tone }) => (
              <div key={d}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-semibold capitalize">{d}</span>
                  <span className="tnum text-faint">{counts[d]}</span>
                </div>
                <Meter value={counts[d] / maxCount} bars={40} tone={tone} />
              </div>
            ))}
            {decided === 0 && <p className="text-sm text-faint">No decisions yet — resolve an appeal to populate this.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <SectionLabel>Well-being</SectionLabel>
          <div className="mt-2 font-display text-4xl font-extrabold tabular-nums">{reveals}</div>
          <div className="mt-1 text-xs text-faint">flagged-media reveals logged</div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Sensitive media stays shielded by default. Every reveal is a deliberate, recorded action — exposure is the exception, not the norm.
          </p>
        </Card>
      </div>
    </div>
  )
}
