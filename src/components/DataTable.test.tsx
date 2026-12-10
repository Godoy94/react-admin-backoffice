import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './DataTable'

interface Row {
  id: string
  name: string
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Nome', sortable: true, render: (r) => r.name },
  { key: 'id', header: 'Código', render: (r) => r.id },
]
const rows: Row[] = [{ id: '1', name: 'Ana' }, { id: '2', name: 'Bruno' }]

const setup = (props: Partial<Parameters<typeof DataTable<Row>>[0]> = {}) => {
  const onSort = vi.fn()
  render(
    <DataTable caption="Tabela" columns={columns} rows={rows} rowKey={(r) => r.id} sortBy="" sortDir="asc" onSort={onSort} {...props} />,
  )
  return { onSort }
}

describe('DataTable', () => {
  it('renderiza as linhas', () => {
    setup()
    expect(screen.getByText('Ana')).toBeInTheDocument()
    expect(screen.getByText('Bruno')).toBeInTheDocument()
  })

  it('ordena ao clicar no cabeçalho e alterna a direção', async () => {
    const { onSort } = setup()
    await userEvent.click(screen.getByRole('button', { name: /nome/i }))
    expect(onSort).toHaveBeenCalledWith('name', 'asc')
  })

  it('inverte a direção quando a coluna já está ordenada', async () => {
    const { onSort } = setup({ sortBy: 'name', sortDir: 'asc' })
    expect(screen.getByRole('columnheader', { name: /nome/i })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(screen.getByRole('button', { name: /nome/i }))
    expect(onSort).toHaveBeenCalledWith('name', 'desc')
  })

  it('mostra mensagem quando está vazia', () => {
    setup({ rows: [], emptyMessage: 'Nada aqui' })
    expect(screen.getByText('Nada aqui')).toBeInTheDocument()
  })
})
