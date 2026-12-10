import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Column, DataTable } from '../components/DataTable'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ListToolbar } from '../components/ListToolbar'
import { PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { QueryError } from '../components/QueryState'
import { StatusBadge } from '../components/StatusBadge'
import { useToast } from '../context/ToastContext'
import { useCustomers, useDeleteCustomer } from '../hooks/queries'
import { useListParams } from '../hooks/useListParams'
import type { Customer } from '../types'
import { formatDate, formatPhone } from '../utils/format'

export default function CustomersPage() {
  const { query, update } = useListParams()
  const { data, isError, isFetching, isPlaceholderData, refetch } = useCustomers(query)
  const remove = useDeleteCustomer()
  const toast = useToast()
  const [target, setTarget] = useState<Customer | null>(null)

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Nome',
      sortable: true,
      render: (c) => (
        <>
          <strong>{c.name}</strong>
          <small className="block muted">{c.email}</small>
        </>
      ),
    },
    { key: 'phone', header: 'Telefone', render: (c) => formatPhone(c.phone) },
    { key: 'city', header: 'Cidade', sortable: true, render: (c) => `${c.city}/${c.state}` },
    { key: 'status', header: 'Status', sortable: true, render: (c) => <StatusBadge status={c.status} /> },
    { key: 'createdAt', header: 'Cadastro', sortable: true, render: (c) => formatDate(c.createdAt) },
    {
      key: 'actions',
      header: 'Ações',
      className: 'col-actions',
      render: (c) => (
        <div className="row-actions">
          <Link to={`/clientes/${c.id}`} className="btn btn--ghost" aria-label={`Editar ${c.name}`}>
            Editar
          </Link>
          <button type="button" className="btn btn--ghost btn--danger-text" aria-label={`Excluir ${c.name}`} onClick={() => setTarget(c)}>
            Excluir
          </button>
        </div>
      ),
    },
  ]

  const confirmDelete = () => {
    if (!target) return
    remove.mutate(target.id, {
      onSuccess: () => toast.success(`Cliente "${target.name}" excluído`),
      onError: (e) => toast.error(e.message),
      onSettled: () => setTarget(null),
    })
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Gerencie a base de clientes."
        actions={
          <Link to="/clientes/novo" className="btn btn--primary">
            + Novo cliente
          </Link>
        }
      />
      <section className="card">
        <ListToolbar
          search={query.search}
          onSearch={(search) => update({ search })}
          searchPlaceholder="Buscar por nome, e-mail, cidade ou telefone"
          status={query.status}
          onStatus={(status) => update({ status })}
          statusOptions={[
            { value: 'ativo', label: 'Ativo' },
            { value: 'inativo', label: 'Inativo' },
          ]}
        />
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : (
          <>
            <DataTable
              caption="Lista de clientes"
              columns={columns}
              rows={data?.data ?? []}
              rowKey={(c) => c.id}
              sortBy={query.sortBy}
              sortDir={query.sortDir}
              onSort={(sortBy, sortDir) => update({ sortBy, sortDir })}
              loading={isFetching || isPlaceholderData}
              emptyMessage="Nenhum cliente encontrado com os filtros atuais."
            />
            {data && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.pageSize}
                onChange={(page) => update({ page })}
              />
            )}
          </>
        )}
      </section>
      <ConfirmDialog
        open={Boolean(target)}
        title="Excluir cliente"
        message={`Tem certeza que deseja excluir "${target?.name}"? Esta ação não pode ser desfeita.`}
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  )
}
