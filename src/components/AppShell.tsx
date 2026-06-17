import type { ReactNode } from 'react'
import { useDeskStore, openCaseCount } from '../store/useDeskStore'

export function AppShell({ children }: { children: ReactNode }) {
  const reviewer = useDeskStore((s) => s.reviewer)
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const toggleShield = useDeskStore((s) => s.toggleShield)
  const resetDemo = useDeskStore((s) => s.resetDemo)
  const count = useDeskStore(openCaseCount)

  return (
    <div className="flex h-full flex-col bg-stone-50 text-stone-900">
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="font-extrabold tracking-tight">TCS × YouTube</span>
          <span className="h-4 w-px bg-stone-300" />
          <span className="ml-3 text-sm font-medium text-stone-500">Evidence Desk · Appeals</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="rounded-full bg-stone-100 px-3 py-1 font-medium">
            Appeals in queue: <b className="text-accent">{count}</b>
          </span>
          <button
            onClick={toggleShield}
            className={`rounded-md px-3 py-1 font-medium ${shieldOn ? 'bg-ok/10 text-ok' : 'bg-stone-100 text-stone-600'}`}
          >
            Well-being shield: {shieldOn ? 'ON' : 'OFF'}
          </button>
          <span className="text-stone-700">
            {reviewer.name} · <span className="text-stone-500">{reviewer.tier}</span>
          </span>
          <button onClick={resetDemo} className="rounded-md border border-stone-300 px-3 py-1 text-stone-600 hover:bg-stone-100">
            Reset demo
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  )
}
