import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider, useToast } from './ToastContext'

function Trigger() {
  const toast = useToast()
  return (
    <>
      <button onClick={() => toast.success('Salvo!')}>ok</button>
      <button onClick={() => toast.error('Falhou')}>erro</button>
    </>
  )
}

afterEach(() => vi.useRealTimers())

describe('ToastProvider', () => {
  it('exibe e fecha manualmente uma notificação', async () => {
    render(<ToastProvider><Trigger /></ToastProvider>)
    await userEvent.click(screen.getByText('ok'))
    expect(screen.getByRole('status')).toHaveTextContent('Salvo!')
    await userEvent.click(screen.getByRole('button', { name: 'Fechar notificação' }))
    expect(screen.queryByText('Salvo!')).not.toBeInTheDocument()
  })

  it('usa role alert para erros e remove após o tempo', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<ToastProvider duration={1000}><Trigger /></ToastProvider>)
    await userEvent.click(screen.getByText('erro'))
    expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
    act(() => void vi.advanceTimersByTime(1100))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
