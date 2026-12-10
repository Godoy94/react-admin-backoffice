import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('mostra o intervalo e navega entre páginas', async () => {
    const onChange = vi.fn()
    render(<Pagination page={2} totalPages={3} total={20} pageSize={8} onChange={onChange} />)
    expect(screen.getByText('9–16 de 20 registros')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(onChange).toHaveBeenCalledWith(3)
    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('desabilita os botões nos limites', () => {
    render(<Pagination page={1} totalPages={1} total={3} pageSize={8} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled()
  })
})
