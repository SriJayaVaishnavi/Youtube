/* The human-in-the-loop made visible:
   "AI sorts and proposes. People decide." — AI steps in red, human steps in green. */

interface Step {
  label: string
  actor: 'AI' | 'You'
}

const STEPS: Step[] = [
  { label: 'Assembles the case', actor: 'AI' },
  { label: 'Proposes a call', actor: 'AI' },
  { label: 'Decides', actor: 'You' },
  { label: 'Replies to the creator', actor: 'You' },
  { label: 'Hands back the lesson', actor: 'You' },
]

export function HitlBar({ active }: { active: number }) {
  return (
    <div className="mb-5 overflow-hidden rounded-xl2 border border-line bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">Human-in-the-loop</span>
        <span className="text-[11px] font-semibold">
          <span className="text-accent">AI proposes.</span> <span className="text-ok">You decide.</span>{' '}
          <span className="text-muted">Confidence decides who.</span>
        </span>
      </div>
      <ol className="flex items-stretch">
        {STEPS.map((s, i) => {
          const done = i < active
          const current = i === active
          const isAi = s.actor === 'AI'
          return (
            <li key={s.label} className={`relative flex flex-1 items-center gap-3 px-4 py-3 ${i > 0 ? 'border-l border-line' : ''}`}>
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-black transition-colors ${
                  current
                    ? isAi
                      ? 'bg-accent text-white'
                      : 'bg-ok text-white'
                    : done
                    ? isAi
                      ? 'bg-accent/15 text-accent'
                      : 'bg-ok/15 text-ok'
                    : 'bg-page text-faint'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className="min-w-0">
                <span className={`block text-[10px] font-bold uppercase tracking-wide ${isAi ? 'text-accent' : 'text-ok'}`}>{s.actor}</span>
                <span className={`block truncate text-[12px] font-semibold ${current ? 'text-ink' : 'text-muted'}`}>{s.label}</span>
              </span>
              {current && <span className={`absolute inset-x-0 bottom-0 h-0.5 ${isAi ? 'bg-accent' : 'bg-ok'}`} />}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
