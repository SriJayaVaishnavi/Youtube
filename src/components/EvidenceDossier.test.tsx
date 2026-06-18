import { render, screen } from '@testing-library/react'
import { EvidenceDossier } from './EvidenceDossier'
import { useDeskStore } from '../store/useDeskStore'

beforeEach(() => {
  useDeskStore.getState().resetDemo()
  useDeskStore.getState().openCase('A-2291')
})

test('shows the AI summary and the three panes', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Creator')).toBeInTheDocument()
  expect(screen.getByText('Originality signals')).toBeInTheDocument()
  expect(screen.getByText('The appeal')).toBeInTheDocument()
  expect(screen.getByText(/AI-assembled summary/i)).toBeInTheDocument()
})

test('renders each originality signal with its source', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Raw-footage match')).toBeInTheDocument()
  expect(screen.getByText(/Content ID/)).toBeInTheDocument()
})

test('signals cite their source label so claims are traceable', () => {
  render(<EvidenceDossier />)
  expect(screen.getByText('Frame-by-frame variance')).toBeInTheDocument()
  expect(screen.getByText('Originality model')).toBeInTheDocument()
})
