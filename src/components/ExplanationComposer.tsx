import { useEffect, useState } from 'react'
import { useDeskStore, activeCase as selectActiveCase } from '../store/useDeskStore'
import { Avatar, SectionLabel, Card, AiBadge } from './ui'
import { useAiText } from '../hooks/useAiText'
import { aiDraftReply } from '../services/ai'

export function ExplanationComposer() {
  const c = useDeskStore(selectActiveCase)
  const reviewer = useDeskStore((s) => s.reviewer)
  const draftReady = useDeskStore((s) => s.draftReady)
  const markDraftReady = useDeskStore((s) => s.markDraftReady)
  const sendReply = useDeskStore((s) => s.sendReply)
  const [text, setText] = useState(c?.draftReply ?? '')
  const [edited, setEdited] = useState(false)
  const draft = useAiText(c?.draftReply ?? '', () => aiDraftReply(c!, 'overturn'), [c?.id])
  useEffect(() => {
    if (!edited) setText(draft.text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.text])
  if (!c) return null

  const canSend = draftReady || edited
  const acknowledged = draftReady || edited

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2 rounded-lg bg-ok/10 px-4 py-2.5 text-sm font-medium text-ok ring-1 ring-ok/20">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
          <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
        </svg>
        Flag overturned. Now close the loop with a human reply — not a form letter.
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="overflow-hidden lg:col-span-8">
        <div className="flex items-center gap-3 border-b border-line bg-page px-5 py-3">
          <Avatar name={c.creator.name} size="sm" />
          <div className="min-w-0 text-sm">
            <span className="text-faint">To </span>
            <span className="font-semibold">{c.creator.name}</span>
            <span className="text-faint"> · {c.creator.channel}</span>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-md bg-accent text-[10px] font-black text-white" aria-hidden>
              ✦
            </span>
            <SectionLabel tone="accent">Draft reply to creator</SectionLabel>
            <AiBadge live={draft.live} loading={draft.loading} />
          </div>
          <p className="mb-3 text-[13px] text-muted">AI drafts; you edit and sign. No reply is sent unread.</p>

          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (e.target.value !== c.draftReply) setEdited(true)
            }}
            rows={8}
            className="w-full resize-none rounded-lg border border-line bg-white p-4 text-sm leading-relaxed outline-none ring-accent/20 transition-shadow focus:border-accent focus:ring-2"
          />

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-faint">
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                <path d="M12 12a5 5 0 10-5-5 5 5 0 005 5zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z" />
              </svg>
              Will be signed: {reviewer.name} · {reviewer.tier}
            </span>
            <span className={edited ? 'text-warn' : ''}>{edited ? 'Edited' : 'Unedited AI draft'}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={markDraftReady}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                acknowledged
                  ? 'border-ok/30 bg-ok/10 text-ok'
                  : 'border-line text-muted hover:bg-page'
              }`}
            >
              {acknowledged && (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                  <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
                </svg>
              )}
              I've read this draft
            </button>
            <button
              disabled={!canSend}
              onClick={sendReply}
              className="inline-flex items-center gap-2 rounded-lg bg-ok px-4 py-2 text-sm font-bold text-white transition-all hover:bg-ok-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
              </svg>
              Approve &amp; send
            </button>
            {!canSend && <span className="text-xs text-faint">Read or edit the draft to enable sending.</span>}
          </div>
        </div>
      </Card>

      {/* Context side panel — what sending this reply does */}
      <div className="space-y-4 lg:col-span-4">
        <Card className="p-5">
          <SectionLabel>On send</SectionLabel>
          <ul className="mt-3 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok/10 text-ok">✓</span>
              <span><span className="font-semibold">{c.creator.name}</span> regains monetization immediately.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok/10 text-ok">✓</span>
              <span>The reply is signed by <span className="font-semibold">{reviewer.name}</span> — a named person, not "the system".</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok/10 text-ok">✓</span>
              <span>Case <span className="font-mono text-xs text-faint">{c.id}</span> closes as <span className="font-semibold text-ok">overturned</span>.</span>
            </li>
          </ul>
        </Card>
        <Card className="p-5">
          <SectionLabel>Why this was overturned</SectionLabel>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">{c.aiReasoning}</p>
        </Card>
      </div>
      </div>
    </div>
  )
}
