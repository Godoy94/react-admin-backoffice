import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { PageHeader } from '../components/PageHeader'
import { Loading, QueryError } from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import { useCustomerOptions, useOrder, useSaveOrder } from '../hooks/queries'
import { orderSchema, type OrderFormValues } from '../utils/schemas'
import { paymentLabels, statusLabel } from '../utils/labels'
import type { OrderStatus } from '../types'

const orderStatuses: OrderStatus[] = ['pendente', 'pago', 'enviado', 'entregue', 'cancelado']

export default function OrderFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const order = useOrder(id)
  const customers = useCustomerOptions()
  const save = useSaveOrder(id)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { customerId: '', status: 'pendente', paymentMethod: 'pix', total: undefined, notes: '' },
  })

  useEffect(() => {
    if (order.data && customers.data) {
      const { customerId, status, paymentMethod, total, notes } = order.data
      reset({ customerId, status, paymentMethod, total, notes })
    }
  }, [order.data, customers.data, reset])

  const onSubmit = (values: OrderFormValues) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.success(id ? 'Pedido atualizado com sucesso' : 'Pedido criado com sucesso')
        navigate('/pedidos')
      },
      onError: (e) => toast.error(e.message),
    })

  if ((id && order.isPending) || customers.isPending) return <Loading />
  if (id && order.isError) return <QueryError message={order.error.message} />
  if (customers.isError) return <QueryError message={customers.error.message} />

  return (
    <>
      <PageHeader title={id ? 'Editar pedido' : 'Novo pedido'} subtitle="Preencha os dados do pedido." />
      <form className="card form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form__grid">
          <FormField label="Cliente" error={errors.customerId?.message}>
            {(a) => (
              <select {...a} className="input" {...register('customerId')}>
                <option value="">Selecione…</option>
                {customers.data.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Total (R$)" error={errors.total?.message}>
            {(a) => <input {...a} type="number" step="0.01" min="0" inputMode="decimal" className="input" {...register('total', { valueAsNumber: true })} />}
          </FormField>
          <FormField label="Status" error={errors.status?.message}>
            {(a) => (
              <select {...a} className="input" {...register('status')}>
                {orderStatuses.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Forma de pagamento" error={errors.paymentMethod?.message}>
            {(a) => (
              <select {...a} className="input" {...register('paymentMethod')}>
                {Object.entries(paymentLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <div className="form__full">
            <FormField label="Observações" error={errors.notes?.message} hint="Opcional, até 200 caracteres">
              {(a) => <textarea {...a} rows={3} className="input" {...register('notes')} />}
            </FormField>
          </div>
        </div>
        <div className="form__actions">
          <Link to="/pedidos" className="btn btn--ghost">
            Cancelar
          </Link>
          <button type="submit" className="btn btn--primary" disabled={save.isPending}>
            {save.isPending ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </>
  )
}
