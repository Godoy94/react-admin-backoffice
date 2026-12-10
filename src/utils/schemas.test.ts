import { describe, expect, it } from 'vitest'
import { customerSchema, loginSchema, orderSchema } from './schemas'

const validCustomer = { name: 'Ana Souza', email: 'ana@email.com', phone: '(11) 91234-5678', city: 'Cotia', state: 'sp', status: 'ativo' }

describe('customerSchema', () => {
  it('aceita dados válidos e normaliza a UF', () => {
    const result = customerSchema.safeParse(validCustomer)
    expect(result.success).toBe(true)
    expect(result.data?.state).toBe('SP')
  })

  it('rejeita e-mail, telefone e nome inválidos', () => {
    const result = customerSchema.safeParse({ ...validCustomer, name: 'Al', email: 'x', phone: '123' })
    expect(result.success).toBe(false)
    const fields = result.error?.issues.map((i) => i.path[0])
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'phone']))
  })

  it('exige UF com 2 letras', () => {
    expect(customerSchema.safeParse({ ...validCustomer, state: 'SPP' }).success).toBe(false)
  })
})

describe('orderSchema', () => {
  const valid = { customerId: 'c1', status: 'pago', paymentMethod: 'pix', total: 99.9, notes: '' }

  it('aceita pedido válido', () => {
    expect(orderSchema.safeParse(valid).success).toBe(true)
  })

  it('rejeita total zero, negativo ou NaN', () => {
    expect(orderSchema.safeParse({ ...valid, total: 0 }).success).toBe(false)
    expect(orderSchema.safeParse({ ...valid, total: -5 }).success).toBe(false)
    expect(orderSchema.safeParse({ ...valid, total: NaN }).success).toBe(false)
  })

  it('exige cliente', () => {
    expect(orderSchema.safeParse({ ...valid, customerId: '' }).success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('exige e-mail válido e senha', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '1' }).success).toBe(true)
    expect(loginSchema.safeParse({ email: 'a', password: '' }).success).toBe(false)
  })
})
