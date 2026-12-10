import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { type Column, DataTable } from '../components/DataTable'
import { ListToolbar } from '../components/ListToolbar'
import { PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { QueryError } from '../components/QueryState'
import { StatusBadge } from '../components/StatusBadge'
import { useToast } from '../context/ToastContext'
import { useDeleteOrder, useOrders } from '../hooks/queries'
import { useListParams } from '../hooks/useListParams'
import type { Order } from '../types'
import { formatCurrency, formatDate, formatOrderNumber } from '../utils/format'
import { paymentLabels } from '../utils/labels'

const defaultSort = { sortBy: 'createdAt', sortDir: 'desc' } as const

export default function OrdersPage() {
  const { query, update } = useListParams(defaultSort)
  const { data, isError, isFetching, isPlaceholderData, refetch } = useOrders(query)
  const remove = useDeleteOrder()
  const toast = useToast()
  const [target, setTarget] = useState<Order | null>(null)

  const columns: Column<Order>[] = [
    { key: 'number', header: 'Pedido', sortable: true, render: (o) => <strong>{formatOrderNumber(o.number)}</strong> },
    { key: 'customerName', header: 'Cliente', sortable: true, render: (o) => o.customerName },
    { key: 'status', header: 'Status', sortable: true, render: (o) => <StatusBadge status={o.status} /> },
    { key: 'paymentMethod', header: 'Pagamento', render: (o) => paymentLabels[o.paymentMethod] },
    { key: 'total', header: 'Total', sortable: true, className: 'num', render: (o) => formatCurrency(o.total) },
    { key: 'createdAt', header: 'Data', sortable: true, render: (o) => formatDate(o.createdAt) },
    {
      key: 'actions',
      header: 'Ações',
      className: 'col-actions',
      render: (o) => (
        <div className="row-actions">
          <Link to={`/pedidos/${o.id}`} className="btn btn--ghost" aria-label={`Editar pedido ${formatOrderNumber(o.number)}`}>
            Editar
          </Link>
          <button
            type="button"
            className="btn btn--ghost btn--danger-text"
            aria-label={`Excluir pedido ${formatOrderNumber(o.number)}`}
            onClick={() => setTarget(o)}
          >
            Excluir
          </button>
        </div>
      ),
    },
  ]

  const confirmDelete = () => {
    if (!target) return
    remove.mutate(target.id, {
      onSuccess: () => toast.success(`Pedido ${formatOrderNumber(target.number)} excluído`),
      onError: (e) => toast.error(e.message),
      onSettled: () => setTarget(null),
    })
  }

  return (
    <>
      <PageHeader
        title="Pedidos"
        subtitle="Acompanhe e gerencie os pedidos."
        actions={
          <Link to="/pedidos/novo" className="btn btn--primary">
            + Novo pedido
          </Link>
        }
      />
      <section className="card">
        <ListToolbar
          search={query.search}
          onSearch={(search) => update({ search })}
          searchPlaceholder="Buscar por cliente ou número do pedido"
          status={query.status}
          onStatus={(status) => update({ status })}
          statusOptions={[
            { value: 'pendente', label: 'Pendente' },
            { value: 'pago', label: 'Pago' },
            { value: 'enviado', label: 'Enviado' },
            { value: 'entregue', label: 'Entregue' },
            { value: 'cancelado', label: 'Cancelado' },
          ]}
        />
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : (
          <>
            <DataTable
              caption="Lista de pedidos"
              columns={columns}
              rows={data?.data ?? []}
              rowKey={(o) => o.id}
              sortBy={query.sortBy}
              sortDir={query.sortDir}
              onSort={(sortBy, sortDir) => update({ sortBy, sortDir })}
              loading={isFetching || isPlaceholderData}
              emptyMessage="Nenhum pedido encontrado com os filtros atuais."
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
        title="Excluir pedido"
        message={`Tem certeza que deseja excluir o pedido ${target ? formatOrderNumber(target.number) : ''}?`}
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  )
}
