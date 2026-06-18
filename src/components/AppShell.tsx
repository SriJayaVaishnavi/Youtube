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

const NAV = [
  { label: 'Queue', active: true },
  { label: 'Resolved', active: false },
  { label: 'Insights', active: false },
]

export function AppShell({ children }: { children: ReactNode }) {
  const reviewer = useDeskStore((s) => s.reviewer)
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const toggleShield = useDeskStore((s) => s.toggleShield)
  const resetDemo = useDeskStore((s) => s.resetDemo)
  const count = useDeskStore(openCaseCount)

  return (
    <div className="flex h-full flex-col bg-page text-ink">
      {/* Primary rail */}
      <header className="grain relative z-20 flex items-center gap-5 bg-ink px-6 py-2.5 text-white shadow-rail">
        <div className="flex items-center gap-3">
          <PlayMark />
          {/* Double-click the wordmark to restart the walkthrough (presenter-only;
              intentionally undiscoverable so the UI reads like a live product). */}
          <span
            onDoubleClick={resetDemo}
            title="Evidence Desk"
            className="cursor-default select-none bg-clip-text font-display text-[17px] font-extrabold tracking-tight text-transparent"
            style={{ backgroundImage: 'linear-gradient(90deg,#fff 0%,#fff 44%,#ff7a7a 56%,#ff2a2a 78%)' }}
          >
            TCS × YouTube
          </span>
          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
          <span className="hidden text-[13px] font-semibold tracking-tight text-white/70 sm:block">Evidence Desk</span>
        </div>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <button
              key={n.label}
              className={`relative rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                n.active ? 'bg-white/10 text-white' : 'text-white/55 hover:text-white/90'
              }`}
            >
              {n.label}
              {n.active && (
                <span className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                  {count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {/* Command-palette style search trigger (visual) */}
          <button className="hidden items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1.5 text-[13px] text-white/45 ring-1 ring-white/10 transition-colors hover:bg-white/10 lg:flex">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M10 4a6 6 0 104.47 10.03l4.25 4.25 1.41-1.41-4.25-4.25A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8z" />
            </svg>
            Search appeals
            <span className="ml-2 rounded border border-white/15 px-1.5 text-[11px] font-medium">⌘K</span>
          </button>

          <button
            onClick={toggleShield}
            aria-pressed={shieldOn}
            title="Mask flagged media by default; revealing is logged"
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
              shieldOn ? 'bg-ok/20 text-emerald-200 ring-1 ring-ok/30' : 'bg-white/[0.07] text-white/55 ring-1 ring-white/10'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M12 2 4 5v6c0 5 3.4 8.6 8 11 4.6-2.4 8-6 8-11V5l-8-3z" />
            </svg>
            <span className="hidden xl:inline">Well-being shield: </span>
            {shieldOn ? 'ON' : 'OFF'}
          </button>

          <button
            className="relative grid h-9 w-9 place-items-center rounded-lg text-white/55 transition-colors hover:bg-white/10 hover:text-white"
            title="Notifications"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current">
              <path d="M12 22a2.5 2.5 0 002.45-2h-4.9A2.5 2.5 0 0012 22zm6-6V11a6 6 0 00-4.5-5.8V4a1.5 1.5 0 00-3 0v1.2A6 6 0 006 11v5l-1.7 1.7V19h15.4v-1.3z" />
            </svg>
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-ink" />
          </button>

          <span className="mx-0.5 h-7 w-px bg-white/15" />

          {/* Reviewer persona — the human operating the desk */}
          <button className="group flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-white/10">
            <span className="relative">
              <Avatar name={reviewer.name} size="sm" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-ink" title="On shift" />
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-[13px] font-semibold text-white">{reviewer.name}</span>
              <span className="block text-[11px] font-medium text-white/45">{reviewer.tier}</span>
            </span>
            <svg viewBox="0 0 24 24" className="hidden h-3.5 w-3.5 fill-white/40 sm:block">
              <path d="M7 10l5 5 5-5z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Context sub-bar — breadcrumb + live queue stat */}
      <div className="z-10 flex items-center justify-between border-b border-line bg-white px-6 py-2 text-[12px]">
        <div className="flex items-center gap-1.5 text-faint">
          <span className="font-medium text-muted">Creator Appeals</span>
          <span className="text-line">/</span>
          <span className="font-medium text-muted">Tier 1 queue</span>
        </div>
        <div className="flex items-center gap-4 text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
          <span className="tnum">
            Appeals in queue: <b className="text-accent">{count}</b>
          </span>
        </div>
      </div>

      <main className="flex-1 overflow-auto px-6 py-8">{children}</main>
    </div>
  )
}
