import { useDeskStore } from '../store/useDeskStore'
import type { DeskCase } from '../store/useDeskStore'
import { SectionLabel } from './ui'

export function WellbeingShield({ activeCase }: { activeCase: DeskCase }) {
  const shieldOn = useDeskStore((s) => s.shieldOn)
  const revealed = useDeskStore((s) => s.revealedCaseIds.includes(activeCase.id))
  const reveal = useDeskStore((s) => s.revealContent)

  if (!activeCase.hasGraphicContent) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-line bg-page px-3.5 py-3 text-xs text-muted">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-faint">
          <path d="M12 2 4 5v6c0 5 3.4 8.6 8 11 4.6-2.4 8-6 8-11V5l-8-3z" opacity=".25" />
          <path d="M10.6 14.6 8 12l-1.4 1.4 4 4 6-6L15.2 10z" />
        </svg>
        <span>No sensitive media in this case. Audio rendered as transcript by default.</span>
      </div>
    )
  }

  const masked = shieldOn && !revealed
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="relative">
        <div
          className={`grain flex h-32 items-center justify-center bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white/40 transition-all duration-300 ${
            masked ? 'blur-md grayscale' : ''
          }`}
        >
          flagged content preview
        </div>
        {masked && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-2 text-center">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white/90">
                <path d="M12 2 4 5v6c0 5 3.4 8.6 8 11 4.6-2.4 8-6 8-11V5l-8-3z" />
              </svg>
              <span className="text-[11px] font-semibold text-white/80">Shielded · blur + grayscale</span>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5">
        <SectionLabel>{masked ? 'Reviewer well-being protection' : 'Revealed — action logged'}</SectionLabel>
        {masked && (
          <button
            onClick={() => reveal(activeCase.id)}
            className="inline-flex items-center gap-1.5 rounded-full bg-warn/10 px-3 py-1 text-xs font-bold text-warn ring-1 ring-warn/20 transition-colors hover:bg-warn/15"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M12 5c-5 0-9 4.5-10 7 1 2.5 5 7 10 7s9-4.5 10-7c-1-2.5-5-7-10-7zm0 11a4 4 0 110-8 4 4 0 010 8z" />
            </svg>
            Reveal (logged)
          </button>
        )}
      </div>
    </div>
  )
}
