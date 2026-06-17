import { beforeEach } from 'vitest'
import { useDeskStore, openCaseCount } from './useDeskStore'

const s = () => useDeskStore.getState()

beforeEach(() => {
  s().resetDemo()
})

test('starts on the queue with three open cases', () => {
  expect(s().view).toBe('queue')
  expect(openCaseCount(s())).toBe(3)
})

test('opening a case sets the active id and the dossier tab', () => {
  s().openCase('A-2291')
  expect(s().activeCaseId).toBe('A-2291')
  expect(s().view).toBe('case')
  expect(s().caseTab).toBe('dossier')
})

test('overturn routes to the explanation tab and logs agreement with AI', () => {
  s().openCase('A-2291') // AI recommends overturn
  s().decide('overturn', 'Strong originality signals, clean record.')
  expect(s().caseTab).toBe('explanation')
  expect(s().view).toBe('case')
  const entry = s().decisionLog.at(-1)!
  expect(entry.caseId).toBe('A-2291')
  expect(entry.action).toBe('overturn')
  expect(entry.agreedWithAi).toBe(true)
  expect(entry.rationale).toContain('originality')
  expect(s().cases.find((c) => c.id === 'A-2291')!.status).toBe('overturned')
})

test('escalate returns to the queue and marks the case escalated', () => {
  s().openCase('A-2304')
  s().decide('escalate', 'Conflicting signals, fair-use question.')
  expect(s().view).toBe('queue')
  expect(s().activeCaseId).toBeNull()
  expect(s().cases.find((c) => c.id === 'A-2304')!.status).toBe('escalated')
  expect(openCaseCount(s())).toBe(2)
})

test('uphold marks the case upheld with no reinstatement', () => {
  s().openCase('A-2317')
  s().decide('uphold', 'Duplicate re-uploads, repeat strikes.')
  expect(s().cases.find((c) => c.id === 'A-2317')!.status).toBe('upheld')
  expect(s().cases.find((c) => c.id === 'A-2317')!.creator.monetization).toBe('suspended')
})

test('disagreeing with the AI is recorded in the log', () => {
  s().openCase('A-2291') // AI recommends overturn
  s().decide('escalate', 'I want a second opinion.')
  expect(s().decisionLog.at(-1)!.agreedWithAi).toBe(false)
})

test('sending a reply restores monetization and moves to the handback view', () => {
  s().openCase('A-2291')
  s().decide('overturn', 'Clean record.')
  s().markDraftReady()
  s().sendReply()
  expect(s().cases.find((c) => c.id === 'A-2291')!.creator.monetization).toBe('active')
  expect(s().view).toBe('handback')
})

test('shield is on by default; revealing content is logged once per case', () => {
  expect(s().shieldOn).toBe(true)
  s().revealContent('A-2291')
  expect(s().revealedCaseIds).toEqual(['A-2291'])
  s().revealContent('A-2291')
  expect(s().revealedCaseIds).toEqual(['A-2291']) // no duplicate
})

test('completing the handback returns to the queue', () => {
  s().openCase('A-2291')
  s().decide('overturn', 'Clean record.')
  s().markDraftReady()
  s().sendReply()
  s().completeHandback()
  expect(s().handbackDone).toBe(true)
  expect(s().view).toBe('queue')
})

test('resetDemo restores all three cases to open', () => {
  s().openCase('A-2317')
  s().decide('uphold', 'x')
  s().resetDemo()
  expect(openCaseCount(s())).toBe(3)
  expect(s().decisionLog).toHaveLength(0)
})
