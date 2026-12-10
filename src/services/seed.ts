import type { Customer, Order, OrderStatus, PaymentMethod } from '../types'

/** PRNG determinístico (mulberry32) para que os dados de demonstração sejam estáveis. */
function createRandom(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const firstNames = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Karina', 'Lucas', 'Mariana', 'Nicolas', 'Olívia', 'Paulo', 'Rafaela', 'Samuel', 'Tatiane', 'Vinícius']
const lastNames = ['Almeida', 'Barbosa', 'Cardoso', 'Dias', 'Fernandes', 'Gomes', 'Lima', 'Martins', 'Nogueira', 'Oliveira', 'Pereira', 'Ribeiro', 'Santos', 'Teixeira', 'Souza']
const cities: [string, string][] = [
  ['São Paulo', 'SP'], ['Cotia', 'SP'], ['Campinas', 'SP'], ['Rio de Janeiro', 'RJ'], ['Belo Horizonte', 'MG'],
  ['Curitiba', 'PR'], ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Belém', 'PA'], ['Manaus', 'AM'], ['Recife', 'PE'], ['Goiânia', 'GO'],
]
const statuses: OrderStatus[] = ['pendente', 'pago', 'enviado', 'entregue', 'entregue', 'entregue', 'cancelado']
const payments: PaymentMethod[] = ['pix', 'cartao', 'boleto']

const DAY = 86_400_000

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function buildSeed(now = Date.now()): { customers: Customer[]; orders: Order[] } {
  const rand = createRandom(42)
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)]

  const customers: Customer[] = Array.from({ length: 36 }, (_, i) => {
    const first = pick(firstNames)
    const last = pick(lastNames)
    const [city, state] = pick(cities)
    const ddd = 11 + Math.floor(rand() * 8)
    return {
      id: `c${i + 1}`,
      name: `${first} ${last}`,
      email: `${slug(first)}.${slug(last)}${i + 1}@email.com`,
      phone: `${ddd}9${String(Math.floor(rand() * 90_000_000) + 10_000_000)}`,
      city,
      state,
      status: rand() > 0.15 ? 'ativo' : 'inativo',
      createdAt: new Date(now - Math.floor(rand() * 300 + 20) * DAY).toISOString(),
    }
  })

  const orders: Order[] = Array.from({ length: 90 }, (_, i) => {
    const customer = pick(customers)
    return {
      id: `o${i + 1}`,
      number: 1000 + i + 1,
      customerId: customer.id,
      customerName: customer.name,
      status: pick(statuses),
      paymentMethod: pick(payments),
      total: Math.round((rand() * 1800 + 25) * 100) / 100,
      notes: '',
      createdAt: new Date(now - Math.floor(rand() * 180) * DAY - Math.floor(rand() * DAY)).toISOString(),
    }
  })

  orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  orders.forEach((o, i) => (o.number = 1001 + i))
  return { customers, orders }
}
