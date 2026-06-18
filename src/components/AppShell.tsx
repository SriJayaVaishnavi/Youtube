import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useDeskStore, openCaseCount } from '../store/useDeskStore'
import { Avatar, RiskBadge } from './ui'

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

type Menu = 'bell' | 'account' | null

/* ---- Command palette (⌘K / click search) ---- */
function CommandPalette({ onClose }: { onClose: () => void }) {
  const cases = useDeskStore((s) => s.cases)
  const openCase = useDeskStore((s) => s.openCase)
  const backToQueue = useDeskStore((s) => s.backToQueue)
  const showResolved = useDeskStore((s) => s.showResolved)
  const showInsights = useDeskStore((s) => s.showInsights)
  const [q, setQ] = useState('')

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return cases
    return cases.filter(
      (c) =>
        c.creator.name.toLowerCase().includes(t) ||
        c.creator.channel.toLowerCase().includes(t) ||
        c.id.toLowerCase().includes(t),
    )
  }, [q, cases])

  const navItems = [
    { label: 'Go to Queue', run: backToQueue },
    { label: 'Go to Resolved', run: showResolved },
    { label: 'Go to Insights', run: showInsights },
  ]

  const go = (fn: () => void) => {
    fn()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-xl2 border border-line bg-white shadow-pop">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-faint">
            <path d="M10 4a6 6 0 104.47 10.03l4.25 4.25 1.41-1.41-4.25-4.25A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8z" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search appeals by creator, channel, or case ID…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-faint"
          />
          <kbd className="rounded border border-line px-1.5 text-[11px] text-faint">Esc</kbd>
        </div>
        <div className="max-h-80 overflow-auto p-2">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-faint">Appeals</div>
          {matches.map((c) => (
            <button
              key={c.id}
              onClick={() => go(() => openCase(c.id))}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-page"
            >
              <Avatar name={c.creator.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{c.creator.name}</span>
                <span className="block truncate text-xs text-faint">{c.id} · {c.creator.channel}</span>
              </span>
              <span className="text-[11px] capitalize text-faint">{c.status}</span>
            </button>
          ))}
          {matches.length === 0 && <div className="px-2 py-4 text-center text-sm text-faint">No matching appeals.</div>}
          <div className="mt-1 border-t border-line px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-faint">Navigate</div>
          {navItems.map((n) => (
            <button key={n.label} onClick={() => go(n.run)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-page">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-page text-faint">→</span>
              {n.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const reviewer = useDeskStore((s) => s.reviewer)
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const toggleShield = useDeskStore((s) => s.toggleShield)
  const resetDemo = useDeskStore((s) => s.resetDemo)
  const backToQueue = useDeskStore((s) => s.backToQueue)
  const showResolved = useDeskStore((s) => s.showResolved)
  const showInsights = useDeskStore((s) => s.showInsights)
  const openCase = useDeskStore((s) => s.openCase)
  const view = useDeskStore((s) => s.view)
  const cases = useDeskStore((s) => s.cases)
  const aiCalls = useDeskStore((s) => s.aiCalls)
  const aiTokens = useDeskStore((s) => s.aiTokens)
  const count = useDeskStore(openCaseCount)

  const [menu, setMenu] = useState<Menu>(null)
  const [palette, setPalette] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
        setMenu(null)
      } else if (e.key === 'Escape') {
        setPalette(false)
        setMenu(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const nav = [
    { label: 'Queue', run: backToQueue, active: view === 'queue' || view === 'case' || view === 'handback', badge: count },
    { label: 'Resolved', run: showResolved, active: view === 'resolved' },
    { label: 'Insights', run: showInsights, active: view === 'insights' },
  ]

  const alerts = cases.filter((c) => c.status === 'open')
  const toggleMenu = (m: Menu) => setMenu((cur) => (cur === m ? null : m))

  return (
    <div className="flex h-full flex-col bg-page text-ink">
      <header className="grain relative z-20 flex items-center gap-5 bg-ink px-6 py-2.5 text-white shadow-rail">
        <button onClick={backToQueue} className="flex items-center gap-3" title="Evidence Desk — home">
          <PlayMark />
          <span
            className="bg-clip-text font-display text-[17px] font-extrabold tracking-tight text-transparent"
            style={{ backgroundImage: 'linear-gradient(90deg,#fff 0%,#fff 44%,#ff7a7a 56%,#ff2a2a 78%)' }}
          >
            TCS × YouTube
          </span>
          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
          <span className="hidden text-[13px] font-semibold tracking-tight text-white/70 sm:block">Evidence Desk</span>
        </button>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <button
              key={n.label}
              onClick={n.run}
              className={`relative rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                n.active ? 'bg-white/10 text-white' : 'text-white/55 hover:text-white/90'
              }`}
            >
              {n.label}
              {n.badge != null && (
                <span className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">{n.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <span
            className="hidden items-center gap-1.5 rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[12px] font-medium text-white/55 ring-1 ring-white/10 tnum md:flex"
            title="Live LLM usage this session (assemble · recommend · draft jobs)"
          >
            <span className="text-accent">✦</span>
            {aiCalls > 0 ? <>AI · {aiCalls} calls · {aiTokens.toLocaleString()} tok</> : <>AI · ready</>}
          </span>
          <button
            onClick={() => { setPalette(true); setMenu(null) }}
            className="hidden items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1.5 text-[13px] text-white/45 ring-1 ring-white/10 transition-colors hover:bg-white/10 lg:flex"
          >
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

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('bell')}
              aria-expanded={menu === 'bell'}
              className={`relative grid h-9 w-9 place-items-center rounded-lg transition-colors hover:bg-white/10 hover:text-white ${menu === 'bell' ? 'bg-white/10 text-white' : 'text-white/55'}`}
              title="Notifications"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current">
                <path d="M12 22a2.5 2.5 0 002.45-2h-4.9A2.5 2.5 0 0012 22zm6-6V11a6 6 0 00-4.5-5.8V4a1.5 1.5 0 00-3 0v1.2A6 6 0 006 11v5l-1.7 1.7V19h15.4v-1.3z" />
              </svg>
              {alerts.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-ink" />}
            </button>
            {menu === 'bell' && (
              <div className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-xl2 border border-line bg-white text-ink shadow-pop">
                <div className="border-b border-line px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">
                  Notifications · {alerts.length}
                </div>
                <div className="max-h-80 overflow-auto">
                  {alerts.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { openCase(c.id); setMenu(null) }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-page"
                    >
                      <Avatar name={c.creator.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">{c.creator.name}</span>
                        <span className="block text-xs text-muted">Appeal {c.id} awaiting review · {c.appealAgeLabel}</span>
                      </span>
                      <RiskBadge risk={c.risk} />
                    </button>
                  ))}
                  {alerts.length === 0 && <div className="px-4 py-6 text-center text-sm text-faint">You're all caught up.</div>}
                </div>
              </div>
            )}
          </div>

          <span className="mx-0.5 h-7 w-px bg-white/15" />

          {/* Account */}
          <div className="relative">
            <button
              onClick={() => toggleMenu('account')}
              aria-expanded={menu === 'account'}
              className={`group flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-white/10 ${menu === 'account' ? 'bg-white/10' : ''}`}
            >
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
            {menu === 'account' && (
              <div className="absolute right-0 top-12 z-40 w-64 overflow-hidden rounded-xl2 border border-line bg-white text-ink shadow-pop">
                <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                  <Avatar name={reviewer.name} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{reviewer.name}</div>
                    <div className="truncate text-[11px] text-faint">{reviewer.tier}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 text-xs text-ok">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> On shift
                </div>
                <div className="border-t border-line p-1.5">
                  <button
                    onClick={() => { resetDemo(); setMenu(null) }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium hover:bg-page"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-muted">
                      <path d="M12 5V2L7 7l5 5V8a4 4 0 11-4 4H6a6 6 0 106-7z" />
                    </svg>
                    Restart walkthrough
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Click-away layer for dropdown menus */}
      {menu && <button className="fixed inset-0 z-30 cursor-default" aria-hidden tabIndex={-1} onClick={() => setMenu(null)} />}

      {/* Context sub-bar */}
      <div className="z-10 flex items-center justify-between border-b border-line bg-white px-6 py-2 text-[12px]">
        <div className="flex items-center gap-1.5 text-faint">
          <span className="font-medium text-muted">Creator Appeals</span>
          <span className="text-line">/</span>
          <span className="font-medium text-muted capitalize">{view === 'case' || view === 'handback' ? 'Tier 1 queue' : view}</span>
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

      <main className="flex-1 overflow-auto px-6 py-8 xl:px-10">{children}</main>

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </div>
  )
}
