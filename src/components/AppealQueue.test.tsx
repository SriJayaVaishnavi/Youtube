import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppealQueue } from './AppealQueue'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => useDeskStore.getState().resetDemo())

test('lists the three open creators', () => {
  render(<AppealQueue />)
  expect(screen.getByText('Pip & Clay Studio')).toBeInTheDocument()
  expect(screen.getByText('DailyClips Digest')).toBeInTheDocument()
  expect(screen.getByText('TrendRipper')).toBeInTheDocument()
})

test('clicking a row opens that case', async () => {
  render(<AppealQueue />)
  await userEvent.click(screen.getByText('Pip & Clay Studio'))
  expect(useDeskStore.getState().activeCaseId).toBe('A-2291')
  expect(useDeskStore.getState().view).toBe('case')
})

test('resolved cases drop off the queue', () => {
  useDeskStore.getState().openCase('A-2317')
  useDeskStore.getState().decide('uphold', 'x')
  render(<AppealQueue />)
  expect(screen.queryByText('TrendRipper')).not.toBeInTheDocument()
})
