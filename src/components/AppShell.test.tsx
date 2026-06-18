import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppShell } from './AppShell'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => useDeskStore.getState().resetDemo())

test('shell shows the brand, reviewer, and the open-case count', () => {
  render(<AppShell><div>body</div></AppShell>)
  expect(screen.getByText('TCS × YouTube')).toBeInTheDocument()
  expect(screen.getByText(/Maya R\./)).toBeInTheDocument()
  expect(screen.getByText(/Appeals in queue:/)).toHaveTextContent('3')
  expect(screen.getByText('body')).toBeInTheDocument()
})

test('nav buttons drive the view', async () => {
  render(<AppShell><div /></AppShell>)
  await userEvent.click(screen.getByRole('button', { name: /^Resolved$/i }))
  expect(useDeskStore.getState().view).toBe('resolved')
  await userEvent.click(screen.getByRole('button', { name: /^Insights$/i }))
  expect(useDeskStore.getState().view).toBe('insights')
})

test('command palette opens, filters, and jumps to a case', async () => {
  render(<AppShell><div /></AppShell>)
  await userEvent.click(screen.getByRole('button', { name: /Search appeals/i }))
  const input = screen.getByPlaceholderText(/Search appeals by creator/i)
  await userEvent.type(input, 'Pip')
  await userEvent.click(screen.getByText('Pip & Clay Studio'))
  expect(useDeskStore.getState().activeCaseId).toBe('A-2291')
  expect(useDeskStore.getState().view).toBe('case')
})

test('account menu restart resets the demo', async () => {
  useDeskStore.getState().openCase('A-2317')
  useDeskStore.getState().decide('uphold', 'x')
  expect(useDeskStore.getState().decisionLog).toHaveLength(1)
  render(<AppShell><div /></AppShell>)
  await userEvent.click(screen.getByRole('button', { name: /Maya R/i }))
  await userEvent.click(screen.getByRole('button', { name: /Restart walkthrough/i }))
  expect(useDeskStore.getState().decisionLog).toHaveLength(0)
  expect(useDeskStore.getState().view).toBe('queue')
})
