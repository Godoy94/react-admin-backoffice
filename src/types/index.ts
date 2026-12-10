export type CustomerStatus = 'ativo' | 'inativo'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  city: string
  state: string
  status: CustomerStatus
  createdAt: string
}

export type OrderStatus = 'pendente' | 'pago' | 'enviado' | 'entregue' | 'cancelado'
export type PaymentMethod = 'pix' | 'cartao' | 'boleto'

export interface Order {
  id: string
  number: number
  customerId: string
  customerName: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  total: number
  notes: string
  createdAt: string
}

export type SortDirection = 'asc' | 'desc'

export interface ListQuery {
  page: number
  pageSize: number
  search: string
  status: string
  sortBy: string
  sortDir: SortDirection
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface User {
  name: string
  email: string
  role: string
}

export interface DashboardStats {
  revenue: number
  orders: number
  averageTicket: number
  activeCustomers: number
  revenueByMonth: { month: string; receita: number; pedidos: number }[]
  ordersByStatus: { status: OrderStatus; total: number }[]
  recentOrders: Order[]
}
