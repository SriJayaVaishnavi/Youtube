import { INITIAL_CASES, REVIEWER } from './cases'

test('there are exactly three cases', () => {
  expect(INITIAL_CASES).toHaveLength(3)
})

test('the three cases cover overturn, escalate, and uphold recommendations', () => {
  const recs = INITIAL_CASES.map((c) => c.aiRecommendation).sort()
  expect(recs).toEqual(['escalate', 'overturn', 'uphold'])
})

test('every case has signals, a draft reply, and an AI summary that is non-empty', () => {
  for (const c of INITIAL_CASES) {
    expect(c.signals.length).toBeGreaterThan(0)
    expect(c.draftReply.length).toBeGreaterThan(0)
    expect(c.aiSummary.length).toBeGreaterThan(0)
    expect(c.confidence).toBeGreaterThanOrEqual(0)
    expect(c.confidence).toBeLessThanOrEqual(1)
  }
})

test('reviewer identity is defined', () => {
  expect(REVIEWER.name).toBeTruthy()
  expect(REVIEWER.tier).toBeTruthy()
})
