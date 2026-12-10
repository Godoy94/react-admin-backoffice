import type { ListQuery, Paginated } from '../types'

export const DEFAULT_QUERY: ListQuery = {
  page: 1,
  pageSize: 8,
  search: '',
  status: '',
  sortBy: '',
  sortDir: 'asc',
}

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

interface Options<T> {
  searchFields: (keyof T)[]
  statusField: keyof T
}

/** Aplica busca, filtro por status, ordenação e paginação a uma lista em memória. */
export function applyListQuery<T extends object>(
  items: T[],
  query: ListQuery,
  { searchFields, statusField }: Options<T>,
): Paginated<T> {
  const term = normalize(query.search.trim())
  let result = items.filter((item) => {
    if (query.status && String(item[statusField]) !== query.status) return false
    if (!term) return true
    return searchFields.some((field) => normalize(String(item[field] ?? '')).includes(term))
  })

  if (query.sortBy) {
    const key = query.sortBy as keyof T
    const factor = query.sortDir === 'desc' ? -1 : 1
    result = [...result].sort((a, b) => {
      const va = a[key]
      const vb = b[key]
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor
      return String(va).localeCompare(String(vb), 'pt-BR', { numeric: true }) * factor
    })
  }

  const total = result.length
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize))
  const page = Math.min(Math.max(1, query.page), totalPages)
  const start = (page - 1) * query.pageSize
  return { data: result.slice(start, start + query.pageSize), total, page, pageSize: query.pageSize, totalPages }
}
