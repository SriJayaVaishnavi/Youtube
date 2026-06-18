import type { ReactNode } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { WellbeingShield } from './WellbeingShield'
import { Avatar, Meter, DispositionPill, SectionLabel, Card, AiBadge } from './ui'
import { useAiText } from '../hooks/useAiText'
import { aiSummary } from '../services/ai'

/* Turn "[Content ID]"-style inline source brackets into superscript footnote
   markers. Keeps the prose clean, makes claims feel cited, and (deliberately)
   removes the literal source names from the summary so the Originality-signals
   pane below is the single source of truth for each label. */
function CitedSummary({ text }: { text: string }) {
  const nodes: ReactNode[] = []
  const re = /\s*\[([^\]]+)\]/g
  let last = 0
  let n = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    nodes.push(text.slice(last, m.index))
    n += 1
    nodes.push(
      <sup
        key={`c${n}`}
        title={m[1]}
        className="ml-0.5 inline-grid h-4 w-4 -translate-y-0.5 place-items-center rounded-full bg-accent/15 align-baseline text-[9px] font-bold text-accent"
      >
        {n}
      </sup>,
    )
    last = re.lastIndex
  }
  nodes.push(text.slice(last))
  return <>{nodes}</>
}

function Pane({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <Card className={`p-4 ${className}`}>
      <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{title}</h3>
      {children}
    </Card>
  )
}

export function EvidenceDossier() {
  const c = useDeskStore(selectActiveCase)
  const summary = useAiText(c?.aiSummary ?? '', () => aiSummary(c!), [c?.id])
  if (!c) return null

  return (
    <div className="space-y-4">
      {/* AI-assembled summary — the machine's first pass, clearly labelled as a proposal */}
      <div className="relative overflow-hidden rounded-xl2 border border-accent/25 bg-gradient-to-br from-accent/[0.06] to-transparent p-5">
        <div className="scanline pointer-events-none absolute inset-0 animate-shimmer" aria-hidden />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-md bg-accent text-[10px] font-black text-white" aria-hidden>
                ✦
              </span>
              <SectionLabel tone="accent">AI-assembled summary</SectionLabel>
              <AiBadge live={summary.live} loading={summary.loading} />
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-[11px] font-semibold text-faint tnum">
                  {Math.round(c.confidence * 100)}% confidence
                </span>
                <Meter value={c.confidence} bars={16} tone="accent" className="w-24" />
              </div>
              <DispositionPill d={c.aiRecommendation} prefix="proposes" />
            </div>
          </div>
          <p className={`mt-3 text-[15px] leading-relaxed text-ink/80 transition-opacity ${summary.loading ? 'opacity-60' : 'opacity-100'}`}>
            <CitedSummary text={summary.text} />
          </p>
          <p className="mt-2 text-[11px] italic text-faint">
            Superscripts cite the originality signals below. A proposal only — the decision is yours.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Creator */}
        <Pane title="Creator" className="lg:col-span-3">
          <div className="flex items-center gap-3">
            <Avatar name={c.creator.name} size="lg" />
            <div className="min-w-0">
              <div className="truncate font-display text-[15px] font-bold tracking-tight">{c.creator.name}</div>
              <div className="truncate text-xs text-faint">{c.creator.channel}</div>
            </div>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <Stat label="Tenure" value={`${c.creator.tenureYears} yrs`} />
            <Stat label="Subscribers" value={c.creator.subscribers.toLocaleString()} />
            <Stat
              label="Valid strikes"
              value={String(c.creator.priorValidStrikes)}
              tone={c.creator.priorValidStrikes === 0 ? 'ok' : c.creator.priorValidStrikes >= 3 ? 'accent' : 'warn'}
            />
            <Stat
              label="Monetization"
              value={c.creator.monetization}
              tone={c.creator.monetization === 'active' ? 'ok' : 'accent'}
            />
          </dl>
        </Pane>

        {/* Originality signals — the equalizer is the motif */}
        <Pane title="Originality signals" className="lg:col-span-5">
          <ul className="space-y-3.5">
            {c.signals.map((sig) => (
              <li key={sig.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{sig.label}</span>
                  <span className="shrink-0 rounded-full bg-page px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-faint ring-1 ring-line">
                    {sig.source}
                  </span>
                </div>
                <Meter value={sig.strength} bars={32} tone={sig.strength >= 0.6 ? 'ok' : sig.strength >= 0.4 ? 'warn' : 'accent'} className="mt-1.5" />
                <p className="mt-1 text-xs leading-snug text-muted">{sig.detail}</p>
              </li>
            ))}
          </ul>
        </Pane>

        {/* The appeal + well-being shield */}
        <div className="space-y-4 lg:col-span-4">
          <Pane title="The appeal">
            <blockquote className="border-l-2 border-accent/40 pl-3 text-sm italic leading-relaxed text-ink/75">
              “{c.appealText}”
            </blockquote>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-faint">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 11h-3V6h2v5h3v2z" />
              </svg>
              Open: {c.appealAgeLabel}
            </div>
          </Pane>
          <WellbeingShield activeCase={c} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'ok' | 'warn' | 'accent' }) {
  const toneCls = tone === 'ok' ? 'text-ok' : tone === 'warn' ? 'text-warn' : tone === 'accent' ? 'text-accent' : 'text-ink'
  return (
    <div className="flex items-center justify-between">
      <dt className="text-faint">{label}</dt>
      <dd className={`font-semibold capitalize ${toneCls}`}>{value}</dd>
    </div>
  )
}
