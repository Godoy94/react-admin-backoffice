import { describe, expect, it } from 'vitest'
import { formatCurrency, formatOrderNumber, formatPhone } from './format'

describe('format', () => {
  it('formata moeda em reais', () => {
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('R$ 1.234,50')
  })

  it('formata telefone com 10 ou 11 dígitos', () => {
    expect(formatPhone('11912345678')).toBe('(11) 91234-5678')
    expect(formatPhone('1133334444')).toBe('(11) 3333-4444')
    expect(formatPhone('123')).toBe('123')
  })

  it('formata número do pedido', () => {
    expect(formatOrderNumber(42)).toBe('#00042')
  })
})
