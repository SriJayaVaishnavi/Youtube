import { useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { SectionLabel, Card } from './ui'

function StepBadge({ n, done }: { n: number; done?: boolean }) {
  return (
    <span
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black ${
        done ? 'bg-ok text-white' : 'bg-accent text-white'
      }`}
      aria-hidden
    >
      {n}
    </span>
  )
}

export function Handback() {
  const c = useDeskStore(selectActiveCase)
  const completeHandback = useDeskStore((s) => s.completeHandback)
  const [tag, setTag] = useState('hand-made stop-motion read as mass-produced')
  const [proposed, setProposed] = useState(false)

  return (
    <div className="w-full animate-fade-in space-y-5">
      <header>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-ok/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ok ring-1 ring-ok/20">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
          </svg>
          Reply sent · monetization restored
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Turn the mistake into a rule</h1>
        <p className="mt-1 text-sm text-muted">
          {c ? <><span className="font-mono text-faint tnum">{c.id}</span> confirmed as a false positive. </> : ''}
          We are paid to make our own queue smaller.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <StepBadge n={1} />
          <SectionLabel>Tag the pattern</SectionLabel>
        </div>
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          className="mt-3 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm outline-none ring-accent/20 transition-shadow focus:border-accent focus:ring-2"
        />
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <StepBadge n={2} done={proposed} />
          <SectionLabel>Propose a rule</SectionLabel>
        </div>
        {!proposed ? (
          <button
            onClick={() => setProposed(true)}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-deep"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
              <path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            Propose rule (human sign-off)
          </button>
        ) : (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-ok/10 px-3.5 py-3 text-sm font-medium text-ok ring-1 ring-ok/20">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 fill-current">
              <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
            </svg>
            <span>Rule candidate queued for sign-off: “{tag}”.</span>
          </p>
        )}
      </Card>
      </div>

      <div className="relative flex flex-col justify-center overflow-hidden rounded-xl2 border border-accent/25 bg-gradient-to-br from-accent/[0.06] to-transparent p-6 lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <StepBadge n={3} />
          <SectionLabel tone="accent">Projected queue shrink</SectionLabel>
        </div>
        <div className="mt-4">
          <div className="font-display text-6xl font-extrabold tabular-nums text-accent">−18%</div>
          <div className="mt-4">
            <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-out"
                style={{ width: proposed ? '82%' : '100%' }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-faint">
              <span>Appeals from this pattern, next quarter</span>
              <span className="italic">illustrative simulation</span>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Fixing the classifier once retires a recurring class of false positives — fewer honest creators wrongly demonetized, and a smaller queue next quarter.
          </p>
        </div>
      </div>
      </div>

      <button
        onClick={completeHandback}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-white"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Done — back to queue
      </button>
    </div>
  )
}
