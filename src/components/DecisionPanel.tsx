import { useEffect, useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import type { Disposition } from '../types'
import { Meter, DispositionPill, SectionLabel, Card, AiBadge } from './ui'
import { useAiText } from '../hooks/useAiText'
import { aiReasoning } from '../services/ai'

const REC_LABEL: Record<Disposition, string> = {
  overturn: 'Overturn the flag',
  uphold: 'Uphold the flag',
  escalate: 'Escalate for deeper review',
}

// Prefilled (editable) so the reviewer can decide in one click — the rationale
// stays required and logged, it just isn't a blank wall. Clearing it re-disables.
const SUGGESTED: Record<Disposition, string> = {
  overturn: 'Strong originality signals and a clean long-term record — the flag is a false positive.',
  uphold: 'Duplicate re-uploads with negligible transformation and repeat valid strikes — flag is well-supported.',
  escalate: 'Conflicting originality signals and an unresolved fair-use question — route to a T2 specialist.',
}

const ACTIONS: { id: Disposition; word: string; desc: string; cls: string }[] = [
  { id: 'overturn', word: 'Overturn', desc: 'Restore monetization', cls: 'bg-ok text-white hover:bg-ok-deep' },
  { id: 'uphold', word: 'Uphold', desc: 'Flag stands; stays suspended', cls: 'bg-ink text-white hover:bg-ink-soft' },
  { id: 'escalate', word: 'Escalate', desc: 'Route to a T2 specialist', cls: 'bg-warn text-white hover:bg-warn-deep' },
]

export function DecisionPanel() {
  const c = useDeskStore(selectActiveCase)
  const decide = useDeskStore((s) => s.decide)
  const [rationale, setRationale] = useState(c ? SUGGESTED[c.aiRecommendation] : '')
  const reasoning = useAiText(c?.aiReasoning ?? '', () => aiReasoning(c!, c!.aiRecommendation), [c?.id])
  // Reset the suggested rationale when the active case changes.
  useEffect(() => {
    if (c) setRationale(SUGGESTED[c.aiRecommendation])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id])
  if (!c) return null
  const ready = rationale.trim().length > 0
  const act = (action: Disposition) => decide(action, rationale.trim())

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SectionLabel tone="accent">AI recommendation</SectionLabel>
            <AiBadge live={reasoning.live} loading={reasoning.loading} />
          </div>
          <DispositionPill d={c.aiRecommendation} prefix="proposes" />
        </div>

        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">{REC_LABEL[c.aiRecommendation]}</h2>

        <div className="mt-3 flex items-center gap-3">
          <Meter value={c.confidence} bars={28} tone="accent" className="max-w-xs flex-1" />
          <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
            {c.confidence.toFixed(2)}
            <span className="ml-1 text-[11px] font-medium uppercase tracking-wide text-faint">confidence</span>
          </span>
        </div>

        <p className={`mt-4 text-sm leading-relaxed text-ink/75 transition-opacity ${reasoning.loading ? 'opacity-60' : 'opacity-100'}`}>{reasoning.text}</p>

        <div className="mt-5">
          <SectionLabel>Comparable past cases</SectionLabel>
          <ul className="mt-2 space-y-1.5 text-sm">
            {c.comparables.map((cmp) => (
              <li key={cmp.id} className="flex items-center justify-between gap-3 rounded-lg bg-page px-3 py-2.5 ring-1 ring-line">
                <span className="flex min-w-0 items-center gap-2 text-muted">
                  <span className="font-mono text-[11px] text-faint tnum">{cmp.id}</span>
                  <span className="truncate">{cmp.summary}</span>
                </span>
                <DispositionPill d={cmp.outcome} />
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card className="flex flex-col p-5">
        <SectionLabel>Your decision</SectionLabel>
        <p className="mt-1.5 text-[13px] leading-snug text-muted">
          AI proposes — you decide. A one-line rationale is required and written to the decision log.
        </p>

        <div className="mt-4 flex items-center justify-between">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-faint">Rationale</label>
          <span className="text-[10px] text-faint tnum">{rationale.trim().length} chars · editable</span>
        </div>
        <textarea
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
          placeholder="one-line rationale (required)"
          rows={4}
          className="mt-1.5 w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-sm leading-relaxed outline-none ring-accent/20 transition-shadow placeholder:text-faint focus:border-accent focus:ring-2"
        />

        <div className="mt-4 flex flex-col gap-2.5">
          {ACTIONS.map((a) => {
            const isAiPick = a.id === c.aiRecommendation
            return (
              <button
                key={a.id}
                disabled={!ready}
                onClick={() => act(a.id)}
                title={a.desc}
                className={`relative w-full rounded-lg px-3 py-2.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${a.cls} ${
                  isAiPick ? 'ring-2 ring-accent/40 ring-offset-1' : ''
                }`}
              >
                {isAiPick && (
                  <span
                    className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-white"
                    aria-hidden
                  />
                )}
                {a.word}
              </button>
            )
          })}
          {!ready && <span className="text-[11px] text-faint">Enter a rationale to enable the decision.</span>}
        </div>
      </Card>
    </div>
  )
}
