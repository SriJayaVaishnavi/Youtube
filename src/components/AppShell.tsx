import type { ReactNode } from 'react'
import { useDeskStore, openCaseCount } from '../store/useDeskStore'
import { Avatar } from './ui'

function PlayMark() {
  return (
    <span
      className="grid h-7 w-10 place-items-center rounded-lg bg-accent shadow-[0_4px_14px_-4px_rgba(255,42,42,0.7)]"
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 translate-x-[1px] fill-white">
        <path d="M5 3.5v17l15-8.5z" />
      </svg>
    </span>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const reviewer = useDeskStore((s) => s.reviewer)
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const toggleShield = useDeskStore((s) => s.toggleShield)
  const resetDemo = useDeskStore((s) => s.resetDemo)
  const count = useDeskStore(openCaseCount)

  return (
    <div className="flex h-full flex-col bg-page text-ink">
      <header className="grain relative z-10 flex items-center justify-between bg-ink px-6 py-3 text-white shadow-rail">
        <div className="flex items-center gap-3.5">
          <PlayMark />
          {/* Single text node (so getByText matches) coloured via a clipped
              gradient — white "TCS ×" sliding into YouTube-red "YouTube". */}
          <span
            className="bg-clip-text font-display text-[17px] font-extrabold tracking-tight text-transparent"
            style={{
              backgroundImage:
                'linear-gradient(90deg,#fff 0%,#fff 44%,#ff7a7a 56%,#ff2a2a 78%)',
            }}
          >
            TCS × YouTube
          </span>
          <span className="mx-1 h-5 w-px bg-white/15" />
          <span className="text-[13px] font-medium tracking-tight text-white/55">
            Evidence Desk · Appeals
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-medium text-white/80 tnum">
            Appeals in queue: <b className="ml-0.5 text-accent">{count}</b>
          </span>

          <button
            onClick={toggleShield}
            aria-pressed={shieldOn}
            title="Mask flagged media by default; revealing is logged"
            className={`group inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              shieldOn
                ? 'bg-ok/20 text-emerald-200 ring-1 ring-ok/30'
                : 'bg-white/10 text-white/60 ring-1 ring-white/10'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M12 2 4 5v6c0 5 3.4 8.6 8 11 4.6-2.4 8-6 8-11V5l-8-3z" />
            </svg>
            Well-being shield: {shieldOn ? 'ON' : 'OFF'}
          </button>

          <span className="mx-0.5 h-6 w-px bg-white/15" />

          <span className="flex items-center gap-2.5 pl-0.5">
            <Avatar name={reviewer.name} size="sm" />
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold text-white">{reviewer.name}</span>
              <span className="block text-[11px] font-medium text-white/45">{reviewer.tier}</span>
            </span>
          </span>

          <button
            onClick={resetDemo}
            className="rounded-full border border-white/15 px-3.5 py-1.5 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            Reset demo
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto px-6 py-8">{children}</main>
    </div>
  )
}
