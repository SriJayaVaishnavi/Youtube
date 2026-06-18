import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DecisionPanel } from './DecisionPanel'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
})

test('shows the AI recommendation and confidence', () => {
  render(<DecisionPanel />)
  expect(screen.getByText(/Overturn the flag/i)).toBeInTheDocument()
  expect(screen.getByText(/0\.91/)).toBeInTheDocument()
})

test('rationale is prefilled so actions are clickable, and clearing it re-disables (still required)', async () => {
  render(<DecisionPanel />)
  const overturn = screen.getByRole('button', { name: /^Overturn$/i })
  expect(overturn).toBeEnabled()
  await userEvent.clear(screen.getByPlaceholderText(/one-line rationale/i))
  expect(overturn).toBeDisabled()
})

test('clicking Overturn commits the decision with an edited rationale', async () => {
  render(<DecisionPanel />)
  const input = screen.getByPlaceholderText(/one-line rationale/i)
  await userEvent.clear(input)
  await userEvent.type(input, 'Clean record, strong signals.')
  await userEvent.click(screen.getByRole('button', { name: /^Overturn$/i }))
  const entry = useDeskStore.getState().decisionLog.at(-1)!
  expect(entry.action).toBe('overturn')
  expect(entry.rationale).toBe('Clean record, strong signals.')
})
