import { render, screen } from '@testing-library/react'
import App from './App'

test('app renders the shell brand', () => {
  render(<App />)
  expect(screen.getByText('TCS × YouTube')).toBeInTheDocument()
})
