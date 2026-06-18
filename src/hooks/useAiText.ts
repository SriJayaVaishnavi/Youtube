import { useEffect, useState } from 'react'
import { useDeskStore } from '../store/useDeskStore'
import type { AiResult } from '../services/ai'

export interface AiTextState {
  text: string
  live: boolean
  loading: boolean
}

/**
 * Runs an AI prose job, starting from the canned `fallback` so the UI (and
 * tests) always have content to show synchronously. When the live call
 * resolves it swaps in the result and records token usage. The fetcher never
 * rejects (the ai service catches and returns the fallback), so this is safe.
 */
export function useAiText(fallback: string, fetcher: () => Promise<AiResult>, deps: unknown[]): AiTextState {
  const recordAi = useDeskStore((s) => s.recordAi)
  const [state, setState] = useState<AiTextState>({ text: fallback, live: false, loading: true })

  useEffect(() => {
    let cancelled = false
    setState({ text: fallback, live: false, loading: true })
    fetcher()
      .then((r) => {
        if (cancelled) return
        setState({ text: r.text, live: r.live, loading: false })
        if (r.live) recordAi(r.tokens)
      })
      .catch(() => {
        if (!cancelled) setState({ text: fallback, live: false, loading: false })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
