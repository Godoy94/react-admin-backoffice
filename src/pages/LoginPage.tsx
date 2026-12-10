import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { DEMO_USER } from '../services/api'
import { loginSchema, type LoginFormValues } from '../utils/schemas'

export default function LoginPage() {
  const { user, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  if (user) return <Navigate to={from} replace />

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password)
      toast.success('Bem-vindo de volta!')
      navigate(from, { replace: true })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Falha ao entrar')
    }
  }

  return (
    <main className="login">
      <form className="card login__card" onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby="login-title">
        <div className="sidebar__brand login__brand">
          <span className="logo" aria-hidden="true">B</span>
          <strong>Backoffice Varejo</strong>
        </div>
        <h1 id="login-title">Entrar</h1>
        <p className="muted">Acesse o painel administrativo.</p>

        <FormField label="E-mail" error={errors.email?.message}>
          {(a) => <input {...a} type="email" className="input" autoComplete="username" {...register('email')} />}
        </FormField>
        <FormField label="Senha" error={errors.password?.message}>
          {(a) => <input {...a} type="password" className="input" autoComplete="current-password" {...register('password')} />}
        </FormField>

        <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </button>

        <aside className="demo-box" aria-label="Credenciais de demonstração">
          <strong>Credenciais de demonstração</strong>
          <p>
            E-mail: <code>{DEMO_USER.email}</code>
            <br />
            Senha: <code>{DEMO_USER.password}</code>
          </p>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setValue('email', DEMO_USER.email, { shouldValidate: true })
              setValue('password', DEMO_USER.password, { shouldValidate: true })
            }}
          >
            Preencher automaticamente
          </button>
        </aside>
      </form>
    </main>
  )
}
