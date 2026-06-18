import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExplanationComposer } from './ExplanationComposer'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
  useDeskStore.getState().decide('overturn', 'Clean record.')
})

test('seeds the textarea with the AI draft', () => {
  render(<ExplanationComposer />)
  // jest-dom's toHaveValue doesn't accept asymmetric matchers in this stack;
  // assert the seeded value directly (same intent).
  expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toContain('restored monetization')
})

test('send is blocked until the draft is read or edited', async () => {
  render(<ExplanationComposer />)
  const send = screen.getByRole('button', { name: /Approve & send/i })
  expect(send).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  expect(send).toBeEnabled()
})

test('editing the draft also unlocks send', async () => {
  render(<ExplanationComposer />)
  await userEvent.type(screen.getByRole('textbox'), ' Thank you.')
  expect(screen.getByRole('button', { name: /Approve & send/i })).toBeEnabled()
})

test('approve & send moves to the handback and restores monetization', async () => {
  render(<ExplanationComposer />)
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  await userEvent.click(screen.getByRole('button', { name: /Approve & send/i }))
  expect(useDeskStore.getState().view).toBe('handback')
  expect(useDeskStore.getState().cases.find((c) => c.id === 'A-2291')!.creator.monetization).toBe('active')
})
