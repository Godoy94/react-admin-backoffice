interface Props {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, total, pageSize, onChange }: Props) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <nav className="pagination" aria-label="Paginação">
      <p className="pagination__info" aria-live="polite">
        {from}–{to} de {total} registros
      </p>
      <div className="pagination__controls">
        <button type="button" className="btn btn--ghost" onClick={() => onChange(page - 1)} disabled={page <= 1}>
          Anterior
        </button>
        <span className="pagination__page">
          Página {page} de {totalPages}
        </span>
        <button type="button" className="btn btn--ghost" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
          Próxima
        </button>
      </div>
    </nav>
  )
}
