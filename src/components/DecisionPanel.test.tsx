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

test('action buttons are disabled until a rationale is entered', async () => {
  render(<DecisionPanel />)
  const overturn = screen.getByRole('button', { name: /^Overturn$/i })
  expect(overturn).toBeDisabled()
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Clean record, strong signals.')
  expect(overturn).toBeEnabled()
})

test('clicking Overturn commits the decision with the rationale', async () => {
  render(<DecisionPanel />)
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Clean record, strong signals.')
  await userEvent.click(screen.getByRole('button', { name: /^Overturn$/i }))
  const entry = useDeskStore.getState().decisionLog.at(-1)!
  expect(entry.action).toBe('overturn')
  expect(entry.rationale).toBe('Clean record, strong signals.')
})
