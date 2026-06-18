import type { ReactNode } from 'react'
import type { Disposition, RiskLevel } from '../types'

/* ------------------------------------------------------------------ *
 * Shared design-system primitives for the Evidence Desk.
 * The recurring motif is an equalizer-style meter — every confidence
 * or originality reading is drawn as a waveform, tying the evidence
 * back to the medium under review (video + audio).
 * ------------------------------------------------------------------ */

const AVATAR_TONES = [
  'bg-rose-100 text-rose-700',
  'bg-amber-100 text-amber-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-orange-100 text-orange-700',
]

function hash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
  const tone = AVATAR_TONES[hash(name) % AVATAR_TONES.length]
  const dim = size === 'lg' ? 'h-12 w-12 text-base' : size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-sm'
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-display font-bold ${tone} ${dim}`}
      aria-hidden
    >
      {initials}
    </span>
  )
}

/** Equalizer-style strength meter. `value` is 0..1. */
export function Meter({
  value,
  tone = 'accent',
  bars = 28,
  className = '',
}: {
  value: number
  tone?: 'accent' | 'ok' | 'warn' | 'ink'
  bars?: number
  className?: string
}) {
  const lit = Math.round(value * bars)
  const litColor =
    tone === 'ok' ? 'bg-ok' : tone === 'warn' ? 'bg-warn' : tone === 'ink' ? 'bg-ink' : 'bg-accent'
  return (
    <div className={`flex h-6 items-end gap-[2px] ${className}`} role="presentation">
      {Array.from({ length: bars }).map((_, i) => {
        // Deterministic waveform shape — taller toward the middle of each lit run.
        const wave = 0.45 + 0.55 * Math.abs(Math.sin((i + 1) * 1.1))
        const on = i < lit
        return (
          <span
            key={i}
            className={`w-full rounded-[1px] transition-all duration-500 ${on ? litColor : 'bg-line'}`}
            style={{ height: `${(on ? wave : 0.28) * 100}%` }}
          />
        )
      })}
    </div>
  )
}

const RISK_TONE: Record<RiskLevel, string> = {
  High: 'bg-accent/10 text-accent ring-accent/20',
  Medium: 'bg-warn/10 text-warn ring-warn/20',
  Low: 'bg-ok/10 text-ok ring-ok/20',
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ${RISK_TONE[risk]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {risk} risk
    </span>
  )
}

const DISP_TONE: Record<Disposition, string> = {
  overturn: 'bg-ok/10 text-ok ring-ok/20',
  uphold: 'bg-ink/5 text-ink ring-ink/15',
  escalate: 'bg-warn/10 text-warn ring-warn/20',
}
const DISP_LABEL: Record<Disposition, string> = {
  overturn: 'Overturn',
  uphold: 'Uphold',
  escalate: 'Escalate',
}

export function DispositionPill({ d, prefix }: { d: Disposition; prefix?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ${DISP_TONE[d]}`}
    >
      {prefix && <span className="opacity-60">{prefix}</span>}
      {DISP_LABEL[d]}
    </span>
  )
}

export function Card({
  children,
  className = '',
  as: As = 'section',
}: {
  children: ReactNode
  className?: string
  as?: 'section' | 'div'
}) {
  return (
    <As className={`rounded-xl2 border border-line bg-white shadow-card ${className}`}>{children}</As>
  )
}

export function AiBadge({ live, loading }: { live: boolean; loading?: boolean }) {
  const label = loading ? 'AI · working…' : live ? 'AI · live' : 'AI · scripted'
  const dot = loading ? 'bg-warn animate-pulse' : live ? 'bg-emerald-500' : 'bg-faint'
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent"
      title={live ? 'Generated live by the LLM' : 'Scripted fallback (no live AI this run)'}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

export function SectionLabel({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'accent' }) {
  return (
    <div
      className={`text-[11px] font-bold uppercase tracking-[0.14em] ${tone === 'accent' ? 'text-accent' : 'text-faint'}`}
    >
      {children}
    </div>
  )
}
