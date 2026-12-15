import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OwnerCrown } from './OwnerCrown'

describe('OwnerCrown', () => {
  it('should show the owner-only tooltip by default', () => {
    render(<OwnerCrown />)
    expect(screen.getByTitle('Exclusivo do dono da loja')).toBeInTheDocument()
  })

  it('should accept a custom tooltip', () => {
    render(<OwnerCrown title="Dono da loja" />)
    expect(screen.getByTitle('Dono da loja')).toBeInTheDocument()
  })

  it('should not change the accessible name of the element it is placed in', () => {
    render(
      <button type="button">
        Papéis
        <OwnerCrown />
      </button>,
    )
    expect(screen.getByRole('button', { name: 'Papéis' })).toBeInTheDocument()
  })
})
