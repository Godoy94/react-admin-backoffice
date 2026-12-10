import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { PageHeader } from '../components/PageHeader'
import { Loading, QueryError } from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import { useCustomer, useSaveCustomer } from '../hooks/queries'
import { customerSchema, type CustomerFormOutput, type CustomerFormValues } from '../utils/schemas'

const emptyValues: CustomerFormValues = { name: '', email: '', phone: '', city: '', state: '', status: 'ativo' }

export default function CustomerFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const customer = useCustomer(id)
  const save = useSaveCustomer(id)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues, unknown, CustomerFormOutput>({
    resolver: zodResolver(customerSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (customer.data) {
      const { name, email, phone, city, state, status } = customer.data
      reset({ name, email, phone, city, state, status })
    }
  }, [customer.data, reset])

  const onSubmit = (values: CustomerFormOutput) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.success(id ? 'Cliente atualizado com sucesso' : 'Cliente cadastrado com sucesso')
        navigate('/clientes')
      },
      onError: (e) => toast.error(e.message),
    })

  if (id && customer.isPending) return <Loading />
  if (id && customer.isError) return <QueryError message={customer.error.message} />

  return (
    <>
      <PageHeader title={id ? 'Editar cliente' : 'Novo cliente'} subtitle="Preencha os dados do cliente." />
      <form className="card form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form__grid">
          <FormField label="Nome completo" error={errors.name?.message}>
            {(a) => <input {...a} className="input" autoComplete="off" {...register('name')} />}
          </FormField>
          <FormField label="E-mail" error={errors.email?.message}>
            {(a) => <input {...a} type="email" className="input" autoComplete="off" {...register('email')} />}
          </FormField>
          <FormField label="Telefone" error={errors.phone?.message} hint="Com DDD, ex.: (11) 91234-5678">
            {(a) => <input {...a} type="tel" className="input" {...register('phone')} />}
          </FormField>
          <FormField label="Cidade" error={errors.city?.message}>
            {(a) => <input {...a} className="input" {...register('city')} />}
          </FormField>
          <FormField label="UF" error={errors.state?.message}>
            {(a) => <input {...a} className="input" maxLength={2} {...register('state')} />}
          </FormField>
          <FormField label="Status" error={errors.status?.message}>
            {(a) => (
              <select {...a} className="input" {...register('status')}>
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            )}
          </FormField>
        </div>
        <div className="form__actions">
          <Link to="/clientes" className="btn btn--ghost">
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
