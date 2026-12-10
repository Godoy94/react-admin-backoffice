import type { Customer, DashboardStats, ListQuery, Order, OrderStatus, Paginated, User } from '../types'
import type { CustomerFormOutput } from '../utils/schemas'
import { applyListQuery } from '../utils/tableQuery'
import { buildSeed } from './seed'

/**
 * API simulada em memória. Cada chamada espera uma latência artificial
 * para exercitar estados de carregamento e erro do TanStack Query.
 * Os dados são reiniciados a cada recarregamento da página.
 */

export const DEMO_USER = { email: 'admin@varejo.com', password: 'admin123' }

let latency = { min: 250, max: 600 }
let db = buildSeed()

export const setLatency = (min: number, max = min) => {
  latency = { min, max }
}

export const resetDb = () => {
  db = buildSeed()
}

const wait = () => {
  const ms = latency.max === 0 ? 0 : latency.min + Math.random() * (latency.max - latency.min)
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

const delay = async <T>(fn: () => T): Promise<T> => {
  await wait()
  return fn()
}

let sequence = 1000

const nextId = (prefix: string) => `${prefix}${Date.now().toString(36)}${sequence++}`

// ---------- Autenticação ----------

export const authApi = {
  login: (email: string, password: string) =>
    delay<User>(() => {
      if (email.trim().toLowerCase() !== DEMO_USER.email || password !== DEMO_USER.password) {
        throw new Error('E-mail ou senha inválidos')
      }
      return { name: 'Gustavo Godoy', email: DEMO_USER.email, role: 'Administrador' }
    }),
}

// ---------- Clientes ----------

export const customersApi = {
  list: (query: ListQuery) =>
    delay<Paginated<Customer>>(() =>
      applyListQuery(db.customers, query, {
        searchFields: ['name', 'email', 'city', 'phone'],
        statusField: 'status',
      }),
    ),

  all: () => delay(() => [...db.customers].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))),

  get: (id: string) =>
    delay(() => {
      const found = db.customers.find((c) => c.id === id)
      if (!found) throw new Error('Cliente não encontrado')
      return found
    }),

  create: (values: CustomerFormOutput) =>
    delay(() => {
      if (db.customers.some((c) => c.email.toLowerCase() === values.email.toLowerCase())) {
        throw new Error('Já existe um cliente com este e-mail')
      }
      const customer: Customer = { ...values, id: nextId('c'), createdAt: new Date().toISOString() }
      db.customers = [customer, ...db.customers]
      return customer
    }),

  update: (id: string, values: CustomerFormOutput) =>
    delay(() => {
      const index = db.customers.findIndex((c) => c.id === id)
      if (index === -1) throw new Error('Cliente não encontrado')
      if (db.customers.some((c) => c.id !== id && c.email.toLowerCase() === values.email.toLowerCase())) {
        throw new Error('Já existe um cliente com este e-mail')
      }
      const updated = { ...db.customers[index], ...values }
      db.customers = db.customers.map((c) => (c.id === id ? updated : c))
      db.orders = db.orders.map((o) => (o.customerId === id ? { ...o, customerName: updated.name } : o))
      return updated
    }),

  remove: (id: string) =>
    delay(() => {
      if (db.orders.some((o) => o.customerId === id)) {
        throw new Error('Não é possível excluir clientes com pedidos vinculados')
      }
      db.customers = db.customers.filter((c) => c.id !== id)
    }),
}

// ---------- Pedidos ----------

export interface OrderInput {
  customerId: string
  status: OrderStatus
  paymentMethod: Order['paymentMethod']
  total: number
  notes: string
}

const customerName = (id: string) => {
  const customer = db.customers.find((c) => c.id === id)
  if (!customer) throw new Error('Cliente não encontrado')
  return customer.name
}

export const ordersApi = {
  list: (query: ListQuery) =>
    delay<Paginated<Order>>(() =>
      applyListQuery(db.orders, query, {
        searchFields: ['customerName', 'number'],
        statusField: 'status',
      }),
    ),

  get: (id: string) =>
    delay(() => {
      const found = db.orders.find((o) => o.id === id)
      if (!found) throw new Error('Pedido não encontrado')
      return found
    }),

  create: (values: OrderInput) =>
    delay(() => {
      const number = Math.max(0, ...db.orders.map((o) => o.number)) + 1
      const order: Order = {
        ...values,
        id: nextId('o'),
        number,
        customerName: customerName(values.customerId),
        createdAt: new Date().toISOString(),
      }
      db.orders = [order, ...db.orders]
      return order
    }),

  update: (id: string, values: OrderInput) =>
    delay(() => {
      const current = db.orders.find((o) => o.id === id)
      if (!current) throw new Error('Pedido não encontrado')
      const updated: Order = { ...current, ...values, customerName: customerName(values.customerId) }
      db.orders = db.orders.map((o) => (o.id === id ? updated : o))
      return updated
    }),

  remove: (id: string) =>
    delay(() => {
      db.orders = db.orders.filter((o) => o.id !== id)
    }),
}

// ---------- Dashboard ----------

const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'short' })

export const dashboardApi = {
  stats: () =>
    delay<DashboardStats>(() => {
      const valid = db.orders.filter((o) => o.status !== 'cancelado')
      const revenue = valid.reduce((sum, o) => sum + o.total, 0)

      const now = new Date()
      const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
        return { key: `${d.getFullYear()}-${d.getMonth()}`, month: monthLabel.format(d).replace('.', ''), receita: 0, pedidos: 0 }
      })
      for (const order of valid) {
        const d = new Date(order.createdAt)
        const bucket = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`)
        if (bucket) {
          bucket.receita += order.total
          bucket.pedidos += 1
        }
      }

      const statuses: OrderStatus[] = ['pendente', 'pago', 'enviado', 'entregue', 'cancelado']
      return {
        revenue,
        orders: db.orders.length,
        averageTicket: valid.length ? revenue / valid.length : 0,
        activeCustomers: db.customers.filter((c) => c.status === 'ativo').length,
        revenueByMonth: months.map(({ month, receita, pedidos }) => ({
          month,
          receita: Math.round(receita * 100) / 100,
          pedidos,
        })),
        ordersByStatus: statuses.map((status) => ({
          status,
          total: db.orders.filter((o) => o.status === status).length,
        })),
        recentOrders: [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
      }
    }),
}
