import type { ReactNode } from 'react'
import type { SortDirection } from '../types'

export interface Column<T> {
  key: string
  header: string
  sortable?: boolean
  render: (row: T) => ReactNode
  className?: string
}

interface Props<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  sortBy: string
  sortDir: SortDirection
  onSort: (key: string, dir: SortDirection) => void
  loading?: boolean
  emptyMessage?: string
  caption: string
}

export function DataTable<T>({ columns, rows, rowKey, sortBy, sortDir, onSort, loading, emptyMessage, caption }: Props<T>) {
  const toggle = (key: string) => {
    if (sortBy === key) onSort(key, sortDir === 'asc' ? 'desc' : 'asc')
    else onSort(key, 'asc')
  }

  return (
    <div className="table-wrap" aria-busy={loading}>
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => {
              const active = sortBy === col.key
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={col.className}
                  aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : col.sortable ? 'none' : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className="sort-btn" onClick={() => toggle(col.key)}>
                      {col.header}
                      <span aria-hidden="true" className={`sort-icon ${active ? 'is-active' : ''}`}>
                        {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className={loading ? 'is-loading' : undefined}>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="table__empty">
                {loading ? 'Carregando…' : (emptyMessage ?? 'Nenhum registro encontrado.')}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => (
                <td key={col.key} data-label={col.header} className={col.className}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
