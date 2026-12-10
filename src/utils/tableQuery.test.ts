import { describe, expect, it } from 'vitest'
import { DEFAULT_QUERY, applyListQuery } from './tableQuery'

interface Row {
  id: number
  name: string
  status: string
  total: number
}

const rows: Row[] = [
  { id: 1, name: 'João Silva', status: 'ativo', total: 30 },
  { id: 2, name: 'Maria Souza', status: 'inativo', total: 10 },
  { id: 3, name: 'Ana Joaquina', status: 'ativo', total: 20 },
  { id: 4, name: 'Carlos Lima', status: 'ativo', total: 5 },
]
const options = { searchFields: ['name'] as (keyof Row)[], statusField: 'status' as keyof Row }
const run = (patch: Partial<typeof DEFAULT_QUERY>) => applyListQuery(rows, { ...DEFAULT_QUERY, ...patch }, options)

describe('applyListQuery', () => {
  it('pagina os resultados', () => {
    const result = run({ pageSize: 3 })
    expect(result.data).toHaveLength(3)
    expect(result.total).toBe(4)
    expect(result.totalPages).toBe(2)
    expect(run({ pageSize: 3, page: 2 }).data).toHaveLength(1)
  })

  it('limita a página ao intervalo válido', () => {
    expect(run({ pageSize: 3, page: 99 }).page).toBe(2)
    expect(run({ page: 0 }).page).toBe(1)
  })

  it('busca ignorando acentos e maiúsculas', () => {
    expect(run({ search: 'joao' }).data.map((r) => r.id)).toEqual([1])
    expect(run({ search: 'JO' }).data.map((r) => r.id)).toEqual([1, 3])
  })

  it('filtra por status', () => {
    expect(run({ status: 'inativo' }).data.map((r) => r.id)).toEqual([2])
  })

  it('combina busca e filtro', () => {
    expect(run({ search: 'jo', status: 'inativo' }).total).toBe(0)
  })

  it('ordena texto e números em ambas as direções', () => {
    expect(run({ sortBy: 'name' }).data.map((r) => r.id)).toEqual([3, 4, 1, 2])
    expect(run({ sortBy: 'total', sortDir: 'desc' }).data.map((r) => r.id)).toEqual([1, 3, 2, 4])
  })

  it('não altera a lista original', () => {
    run({ sortBy: 'total' })
    expect(rows[0].id).toBe(1)
  })
})
