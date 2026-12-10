import { useEffect, useState, type ReactNode } from 'react'
import { useDebounce } from '../hooks/useDebounce'

interface Props {
  search: string
  onSearch: (value: string) => void
  searchPlaceholder: string
  status: string
  onStatus: (value: string) => void
  statusOptions: { value: string; label: string }[]
  actions?: ReactNode
}

export function ListToolbar({ search, onSearch, searchPlaceholder, status, onStatus, statusOptions, actions }: Props) {
  const [text, setText] = useState(search)
  const debounced = useDebounce(text, 300)

  useEffect(() => {
    if (debounced !== search) onSearch(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className="toolbar">
      <div className="toolbar__filters">
        <label className="sr-only" htmlFor="list-search">
          Buscar
        </label>
        <input
          id="list-search"
          type="search"
          className="input"
          placeholder={searchPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <label className="sr-only" htmlFor="list-status">
          Filtrar por status
        </label>
        <select id="list-status" className="input" value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      {actions}
    </div>
  )
}
