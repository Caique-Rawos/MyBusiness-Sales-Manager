import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import i18n from '../../i18n'
import { DateInput } from './DateInput'

function Controlado({ inicial = '', onChange = vi.fn() }: { inicial?: string; onChange?: (valor: string) => void }) {
  const [valor, setValor] = useState(inicial)
  return (
    <DateInput
      label="Data"
      value={valor}
      onChange={novo => {
        setValor(novo)
        onChange(novo)
      }}
    />
  )
}

describe('DateInput', () => {
  it('should show the ISO value in the Portuguese format', () => {
    render(<Controlado inicial="2026-03-25" />)
    expect(screen.getByLabelText('Data')).toHaveValue('25/03/2026')
    expect(screen.getByLabelText('Data')).toHaveAttribute('placeholder', 'dd/mm/aaaa')
  })

  it('should emit an ISO date when a complete date is typed, adding the slashes', () => {
    const onChange = vi.fn()
    render(<Controlado onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '25032026' } })

    expect(screen.getByLabelText('Data')).toHaveValue('25/03/2026')
    expect(onChange).toHaveBeenCalledWith('2026-03-25')
  })

  it('should follow the English month/day order', async () => {
    await i18n.changeLanguage('en')
    const onChange = vi.fn()
    render(<Controlado inicial="2026-03-25" onChange={onChange} />)

    expect(screen.getByLabelText('Data')).toHaveValue('03/25/2026')

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '12/31/2026' } })
    expect(onChange).toHaveBeenCalledWith('2026-12-31')
  })

  it('should not emit an invalid date and restore the last valid one on blur', () => {
    const onChange = vi.fn()
    render(<Controlado inicial="2026-03-25" onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '31/02/2026' } })
    expect(onChange).not.toHaveBeenCalled()

    fireEvent.blur(screen.getByLabelText('Data'))
    expect(screen.getByLabelText('Data')).toHaveValue('25/03/2026')
  })

  it('should emit an empty value when the field is cleared', () => {
    const onChange = vi.fn()
    render(<Controlado inicial="2026-03-25" onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '' } })
    expect(onChange).toHaveBeenCalledWith('')
  })

  it('should pick a date from the calendar, with month names in the active language', async () => {
    await i18n.changeLanguage('es')
    const onChange = vi.fn()
    render(<Controlado inicial="2026-03-25" onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir calendario' }))
    expect(screen.getByText(/marzo 2026/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /10 de marzo de 2026/i }))

    expect(onChange).toHaveBeenCalledWith('2026-03-10')
    expect(screen.queryByText(/marzo 2026/i)).not.toBeInTheDocument()
  })

  it('should translate a validation key passed as error', () => {
    render(<DateInput label="Data" value="" onChange={vi.fn()} error="auth:validation.emailInvalid" />)
    expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
  })
})
