import type { CreatorCase, Disposition } from '../types'

/* ------------------------------------------------------------------ *
 * Light LLM layer (the strawman's three jobs: assemble, recommend, draft).
 *
 * - Calls Groq via the same-origin Vite proxy (/api/groq) so the API key
 *   stays server-side and there is no cross-origin issue.
 * - The AI writes PROSE only. The disposition + confidence stay scripted in
 *   the case data so the demo arc (overturn / escalate / uphold) is
 *   deterministic — the AI argues the call, it never changes it.
 * - Every job has a synchronous canned fallback: if the key is missing, the
 *   network blips, or we're in a test (jsdom), we return the pre-authored
 *   string and mark the result `live: false`. The room never breaks.
 * ------------------------------------------------------------------ */

const ENDPOINT = '/api/groq/openai/v1/chat/completions'
const MODEL = (import.meta as any).env?.VITE_GROQ_MODEL || 'llama-3.3-70b-versatile'

export interface AiResult {
  text: string
  tokens: number
  live: boolean
}

const DISPOSITION_VERB: Record<Disposition, string> = {
  overturn: 'OVERTURN the flag and restore monetization',
  uphold: 'UPHOLD the flag (the demonetization stands)',
  escalate: 'ESCALATE to a Tier-2 specialist',
}

function caseFacts(c: CreatorCase): string {
  const signals = c.signals.map((s) => `- ${s.label} [${s.source}] strength ${Math.round(s.strength * 100)}%: ${s.detail}`).join('\n')
  return [
    `Creator: ${c.creator.name} (${c.creator.channel})`,
    `Tenure: ${c.creator.tenureYears} yrs · Subscribers: ${c.creator.subscribers} · Prior valid strikes: ${c.creator.priorValidStrikes} · Monetization: ${c.creator.monetization}`,
    `Flag: ${c.flagReason}`,
    `Creator's appeal: "${c.appealText}"`,
    `Originality signals:\n${signals}`,
  ].join('\n')
}

async function chat(system: string, user: string, maxTokens = 320): Promise<{ text: string; tokens: number }> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  })
  if (!res.ok) throw new Error(`groq ${res.status}`)
  const data = await res.json()
  const text = data?.choices?.[0]?.message?.content?.trim() ?? ''
  const tokens = data?.usage?.total_tokens ?? 0
  if (!text) throw new Error('empty completion')
  return { text, tokens }
}

/** Job 1 — assemble & summarize the case. Cites signals inline in [brackets]. */
export async function aiSummary(c: CreatorCase): Promise<AiResult> {
  const system =
    'You are an evidence assistant for a YouTube Trust & Safety reviewer handling a wrongly-flagged-creator appeal. ' +
    'Write a tight 2–4 sentence case summary from ONLY the facts given. Cite each signal you use inline in square ' +
    'brackets EXACTLY matching its source name, e.g. [Content ID]. Invent no facts. No preamble, no headings.'
  try {
    const r = await chat(system, caseFacts(c))
    return { ...r, live: true }
  } catch {
    return { text: c.aiSummary, tokens: 0, live: false }
  }
}

/** Job 2 — the reasoning behind the (scripted) recommendation. */
export async function aiReasoning(c: CreatorCase, disposition: Disposition): Promise<AiResult> {
  const system =
    `You are an evidence assistant. The recommended action is fixed: ${DISPOSITION_VERB[disposition]}. ` +
    'In 1–2 sentences, justify that recommendation strictly from the facts (record, signals, precedent). ' +
    'It is a recommendation only — a human makes the call. No preamble.'
  try {
    const r = await chat(system, caseFacts(c), 200)
    return { ...r, live: true }
  } catch {
    return { text: c.aiReasoning, tokens: 0, live: false }
  }
}

/** Job 3 — draft the plain-English reply to the creator. */
export async function aiDraftReply(c: CreatorCase, disposition: Disposition): Promise<AiResult> {
  const system =
    'You draft a short, warm, plain-English reply from a YouTube reviewer to a creator about their monetization appeal. ' +
    `The decision is: ${DISPOSITION_VERB[disposition]}. 3–5 sentences. Specific to their case, respectful, no jargon, ` +
    'no legalese, sign off as the review team. A human will read, edit and sign it before sending. No preamble.'
  try {
    const r = await chat(system, caseFacts(c), 360)
    return { ...r, live: true }
  } catch {
    return { text: c.draftReply, tokens: 0, live: false }
  }
}
