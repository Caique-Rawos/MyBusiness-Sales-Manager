import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('should render a decorative image hidden from assistive technology', () => {
    render(<Logo />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    const img = screen.getByRole('presentation', { hidden: true })
    expect(img).toHaveAttribute('alt', '')
    expect(img).toHaveClass('h-8', 'w-8')
  })

  it('should allow overriding the size', () => {
    render(<Logo className="h-10 w-10" />)
    expect(screen.getByRole('presentation', { hidden: true })).toHaveClass('h-10', 'w-10')
  })
})
