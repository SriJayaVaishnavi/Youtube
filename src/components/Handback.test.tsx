import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Handback } from './Handback'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
  useDeskStore.getState().decide('overturn', 'Clean record.')
  useDeskStore.getState().markDraftReady()
  useDeskStore.getState().sendReply()
})

test('shows the three handback steps and the illustrative-simulation label', () => {
  render(<Handback />)
  expect(screen.getByText(/Tag the pattern/i)).toBeInTheDocument()
  expect(screen.getByText(/Propose a rule/i)).toBeInTheDocument()
  expect(screen.getByText(/illustrative simulation/i)).toBeInTheDocument()
})

test('proposing a rule reveals the sign-off confirmation', async () => {
  render(<Handback />)
  await userEvent.click(screen.getByRole('button', { name: /Propose rule/i }))
  expect(screen.getByText(/rule candidate queued/i)).toBeInTheDocument()
})

test('done returns to the queue', async () => {
  render(<Handback />)
  await userEvent.click(screen.getByRole('button', { name: /back to queue/i }))
  expect(useDeskStore.getState().view).toBe('queue')
  expect(useDeskStore.getState().handbackDone).toBe(true)
})
