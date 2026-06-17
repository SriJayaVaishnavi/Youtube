import { render, screen } from '@testing-library/react'
import { AppShell } from './AppShell'

test('shell shows the brand, reviewer, and the open-case count', () => {
  render(<AppShell><div>body</div></AppShell>)
  expect(screen.getByText('TCS × YouTube')).toBeInTheDocument()
  expect(screen.getByText(/Maya R\./)).toBeInTheDocument()
  expect(screen.getByText(/Appeals in queue:/)).toHaveTextContent('3')
  expect(screen.getByText('body')).toBeInTheDocument()
})
