import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { ListQuery } from '../types'
import { DEFAULT_QUERY } from '../utils/tableQuery'

/** Mantém o estado da tabela (página, busca, filtro e ordenação) na URL. */
export function useListParams(defaultSort?: Pick<ListQuery, 'sortBy' | 'sortDir'>) {
  const [params, setParams] = useSearchParams()

  const query = useMemo<ListQuery>(() => {
    const page = Number(params.get('page'))
    return {
      ...DEFAULT_QUERY,
      ...defaultSort,
      page: Number.isInteger(page) && page > 0 ? page : 1,
      search: params.get('q') ?? '',
      status: params.get('status') ?? '',
      sortBy: params.get('sort') ?? defaultSort?.sortBy ?? '',
      sortDir: params.get('dir') === 'desc' ? 'desc' : params.get('dir') === 'asc' ? 'asc' : (defaultSort?.sortDir ?? 'asc'),
    }
  }, [params, defaultSort])

  const update = useCallback(
    (patch: Partial<ListQuery>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const apply = (key: string, value: string | number | undefined, fallback: string | number) => {
            if (value === undefined) return
            if (String(value) === String(fallback) || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          // Qualquer mudança de filtro volta para a primeira página.
          const resetsPage = patch.search !== undefined || patch.status !== undefined || patch.sortBy !== undefined
          apply('q', patch.search, '')
          apply('status', patch.status, '')
          apply('sort', patch.sortBy, '')
          apply('dir', patch.sortDir, '')
          if (patch.sortBy !== undefined && patch.sortDir === undefined) next.delete('dir')
          if (patch.page !== undefined) apply('page', patch.page, 1)
          else if (resetsPage) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  return { query, update }
}
