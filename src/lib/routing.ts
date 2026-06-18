/* "AI sorts and proposes. People decide. Confidence decides who."
   Confidence routes each appeal to a review lane / tier. */

export interface Route {
  lane: string
  tier: string
  note: string
}

export function routeFor(confidence: number): Route {
  if (confidence >= 0.65) {
    return { lane: 'Fast lane', tier: 'T1 + senior spot-check', note: 'High confidence' }
  }
  return { lane: 'Deep review', tier: 'T2 specialist', note: 'Lower confidence' }
}
