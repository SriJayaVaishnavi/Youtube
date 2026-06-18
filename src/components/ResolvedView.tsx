import { useDeskStore } from '../store/useDeskStore'
import { Avatar, DispositionPill, Card } from './ui'

export function ResolvedView() {
  const cases = useDeskStore((s) => s.cases)
  const decisionLog = useDeskStore((s) => s.decisionLog)
  const openCase = useDeskStore((s) => s.openCase)
  const resolved = cases.filter((c) => c.status !== 'open')

  const lastDecision = (id: string) => decisionLog.filter((e) => e.caseId === id).at(-1)

  return (
    <div className="w-full animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Resolved</h1>
        <p className="mt-1 text-sm text-muted">Closed appeals with the human decision, rationale, and whether it matched the AI proposal.</p>
      </header>

      {resolved.length === 0 ? (
        <Card className="px-5 py-16 text-center">
          <div className="font-display text-lg font-bold">Nothing resolved yet</div>
          <p className="text-sm text-muted">Decide an appeal from the queue and it will appear here.</p>
        </Card>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-white shadow-card">
          {resolved.map((c) => {
            const d = lastDecision(c.id)
            return (
              <button
                key={c.id}
                onClick={() => openCase(c.id)}
                className="flex w-full items-center gap-5 px-5 py-4 text-left transition-colors hover:bg-page/70"
              >
                <Avatar name={c.creator.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-faint tnum">{c.id}</span>
                    <span className="truncate font-display text-[15px] font-bold tracking-tight">{c.creator.name}</span>
                  </div>
                  {d && <div className="mt-0.5 truncate text-[13px] text-muted">“{d.rationale}”</div>}
                </div>
                {d && (
                  <span className="hidden w-44 shrink-0 text-right text-[11px] text-faint sm:block">
                    by {d.reviewer}
                    <span className={`ml-2 font-semibold ${d.agreedWithAi ? 'text-ok' : 'text-warn'}`}>
                      {d.agreedWithAi ? 'matched AI' : 'overrode AI'}
                    </span>
                  </span>
                )}
                <DispositionPill d={c.status === 'overturned' ? 'overturn' : c.status === 'upheld' ? 'uphold' : 'escalate'} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
