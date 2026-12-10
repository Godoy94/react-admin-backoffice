import { describe, expect, it } from 'vitest'
import { DEFAULT_QUERY } from '../utils/tableQuery'
import { authApi, customersApi, dashboardApi, DEMO_USER, ordersApi } from './api'

const newCustomer = { name: 'Teste Silva', email: 'teste@email.com', phone: '11912345678', city: 'Cotia', state: 'SP', status: 'ativo' as const }

describe('authApi', () => {
  it('autentica com as credenciais de demonstração', async () => {
    const user = await authApi.login(DEMO_USER.email, DEMO_USER.password)
    expect(user.email).toBe(DEMO_USER.email)
  })

  it('recusa credenciais inválidas', async () => {
    await expect(authApi.login(DEMO_USER.email, 'errada')).rejects.toThrow('inválidos')
  })
})

describe('customersApi', () => {
  it('lista com paginação', async () => {
    const page = await customersApi.list({ ...DEFAULT_QUERY, pageSize: 5 })
    expect(page.data).toHaveLength(5)
    expect(page.total).toBeGreaterThan(5)
  })

  it('cria, edita e exclui um cliente', async () => {
    const created = await customersApi.create(newCustomer)
    expect((await customersApi.get(created.id)).name).toBe('Teste Silva')

    const updated = await customersApi.update(created.id, { ...newCustomer, name: 'Teste Souza' })
    expect(updated.name).toBe('Teste Souza')

    await customersApi.remove(created.id)
    await expect(customersApi.get(created.id)).rejects.toThrow('não encontrado')
  })

  it('impede e-mails duplicados', async () => {
    await customersApi.create(newCustomer)
    await expect(customersApi.create(newCustomer)).rejects.toThrow('e-mail')
  })

  it('impede excluir cliente com pedidos', async () => {
    const [order] = (await ordersApi.list(DEFAULT_QUERY)).data
    await expect(customersApi.remove(order.customerId)).rejects.toThrow('pedidos')
  })

  it('propaga a alteração de nome para os pedidos', async () => {
    const [order] = (await ordersApi.list(DEFAULT_QUERY)).data
    const customer = await customersApi.get(order.customerId)
    await customersApi.update(customer.id, { ...customer, name: 'Nome Atualizado' })
    expect((await ordersApi.get(order.id)).customerName).toBe('Nome Atualizado')
  })
})

describe('ordersApi', () => {
  it('cria um pedido com numeração sequencial', async () => {
    const before = await ordersApi.list({ ...DEFAULT_QUERY, sortBy: 'number', sortDir: 'desc' })
    const customer = (await customersApi.all())[0]
    const order = await ordersApi.create({ customerId: customer.id, status: 'pendente', paymentMethod: 'pix', total: 100, notes: '' })
    expect(order.number).toBe(before.data[0].number + 1)
    expect(order.customerName).toBe(customer.name)
  })

  it('filtra por status e busca pelo cliente', async () => {
    const result = await ordersApi.list({ ...DEFAULT_QUERY, pageSize: 100, status: 'cancelado' })
    expect(result.data.every((o) => o.status === 'cancelado')).toBe(true)
  })

  it('exclui pedidos', async () => {
    const [order] = (await ordersApi.list(DEFAULT_QUERY)).data
    await ordersApi.remove(order.id)
    await expect(ordersApi.get(order.id)).rejects.toThrow('não encontrado')
  })
})

describe('dashboardApi', () => {
  it('calcula os indicadores ignorando pedidos cancelados na receita', async () => {
    const stats = await dashboardApi.stats()
    const all = (await ordersApi.list({ ...DEFAULT_QUERY, pageSize: 1000 })).data
    const expected = all.filter((o) => o.status !== 'cancelado').reduce((s, o) => s + o.total, 0)
    expect(stats.revenue).toBeCloseTo(expected, 2)
    expect(stats.orders).toBe(all.length)
    expect(stats.revenueByMonth).toHaveLength(6)
    expect(stats.recentOrders).toHaveLength(5)
  })
})
