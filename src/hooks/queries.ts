import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customersApi, dashboardApi, ordersApi, type OrderInput } from '../services/api'
import type { ListQuery } from '../types'
import type { CustomerFormOutput } from '../utils/schemas'

export const keys = {
  customers: ['customers'] as const,
  customerList: (q: ListQuery) => ['customers', 'list', q] as const,
  customer: (id: string) => ['customers', 'detail', id] as const,
  customerOptions: ['customers', 'options'] as const,
  orders: ['orders'] as const,
  orderList: (q: ListQuery) => ['orders', 'list', q] as const,
  order: (id: string) => ['orders', 'detail', id] as const,
  dashboard: ['dashboard'] as const,
}

// ---------- Clientes ----------

export const useCustomers = (query: ListQuery) =>
  useQuery({ queryKey: keys.customerList(query), queryFn: () => customersApi.list(query), placeholderData: keepPreviousData })

export const useCustomerOptions = () => useQuery({ queryKey: keys.customerOptions, queryFn: customersApi.all })

export const useCustomer = (id?: string) =>
  useQuery({ queryKey: keys.customer(id ?? ''), queryFn: () => customersApi.get(id!), enabled: Boolean(id) })

export function useSaveCustomer(id?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (values: CustomerFormOutput) => (id ? customersApi.update(id, values) : customersApi.create(values)),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.customers })
      void client.invalidateQueries({ queryKey: keys.orders })
      void client.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}

export function useDeleteCustomer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: customersApi.remove,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.customers })
      void client.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}

// ---------- Pedidos ----------

export const useOrders = (query: ListQuery) =>
  useQuery({ queryKey: keys.orderList(query), queryFn: () => ordersApi.list(query), placeholderData: keepPreviousData })

export const useOrder = (id?: string) =>
  useQuery({ queryKey: keys.order(id ?? ''), queryFn: () => ordersApi.get(id!), enabled: Boolean(id) })

export function useSaveOrder(id?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (values: OrderInput) => (id ? ordersApi.update(id, values) : ordersApi.create(values)),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.orders })
      void client.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}

export function useDeleteOrder() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ordersApi.remove,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.orders })
      void client.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}

// ---------- Dashboard ----------

export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: dashboardApi.stats })
