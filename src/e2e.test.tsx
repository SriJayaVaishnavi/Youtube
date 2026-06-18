import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { useDeskStore } from './store/useDeskStore'

beforeEach(() => useDeskStore.getState().resetDemo())

test('hero arc: queue → overturn → reply → handback → queue with one fewer case', async () => {
  render(<App />)
  // queue
  await userEvent.click(screen.getByText('Pip & Clay Studio'))
  // dossier → decision tab
  await userEvent.click(screen.getByRole('button', { name: /^Decision$/i }))
  await userEvent.type(screen.getByPlaceholderText(/one-line rationale/i), 'Strong originality signals.')
  await userEvent.click(screen.getByRole('button', { name: /^Overturn$/i }))
  // explanation composer (auto-selected tab)
  await userEvent.click(screen.getByRole('button', { name: /read this draft/i }))
  await userEvent.click(screen.getByRole('button', { name: /Approve & send/i }))
  // handback
  await userEvent.click(screen.getByRole('button', { name: /back to queue/i }))
  // back on the queue, hero case resolved
  expect(screen.queryByText('Pip & Clay Studio')).not.toBeInTheDocument()
  expect(screen.getByText('DailyClips Digest')).toBeInTheDocument()
})
