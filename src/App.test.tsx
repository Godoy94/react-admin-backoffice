import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { DEMO_USER } from './services/api'
import { renderWithProviders } from './test/renderWithProviders'

const login = async () => {
  await userEvent.type(screen.getByLabelText('E-mail'), DEMO_USER.email)
  await userEvent.type(screen.getByLabelText('Senha'), DEMO_USER.password)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('autenticação e rotas protegidas', () => {
  it('redireciona visitantes para o login e mostra as credenciais de demonstração', async () => {
    renderWithProviders(<App />, { route: '/clientes' })
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText(DEMO_USER.email)).toBeInTheDocument()
    expect(screen.getByText(DEMO_USER.password)).toBeInTheDocument()
  })

  it('valida campos obrigatórios no login', async () => {
    renderWithProviders(<App />, { route: '/login' })
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Informe o e-mail')).toBeInTheDocument()
    expect(screen.getByText('Informe a senha')).toBeInTheDocument()
  })

  it('mostra erro com credenciais inválidas', async () => {
    renderWithProviders(<App />, { route: '/login' })
    await userEvent.type(screen.getByLabelText('E-mail'), 'x@y.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos')
  })

  it('entra, volta para a página solicitada e permite sair', async () => {
    renderWithProviders(<App />, { route: '/clientes' })
    await login()
    expect(await screen.findByRole('heading', { name: 'Clientes' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })
})

describe('fluxo de clientes', () => {
  const open = async (route: string) => {
    localStorage.setItem('backoffice:user', JSON.stringify({ name: 'Gustavo', email: DEMO_USER.email, role: 'Administrador' }))
    renderWithProviders(<App />, { route })
  }

  it('lista, busca e filtra clientes', async () => {
    await open('/clientes')
    const table = await screen.findByRole('table', { name: 'Lista de clientes' })
    await waitFor(() => expect(within(table).getAllByRole('row').length).toBe(9)) // cabeçalho + 8

    await userEvent.type(screen.getByLabelText('Buscar'), 'zzzz-inexistente')
    expect(await screen.findByText('Nenhum cliente encontrado com os filtros atuais.')).toBeInTheDocument()
  })

  it('pagina a lista', async () => {
    await open('/clientes')
    expect(await screen.findByText('Página 1 de 5')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(await screen.findByText('Página 2 de 5')).toBeInTheDocument()
  })

  it('mostra erros de validação ao salvar formulário vazio', async () => {
    await open('/clientes/novo')
    await userEvent.click(await screen.findByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Informe o nome completo (mín. 3 caracteres)')).toBeInTheDocument()
    expect(screen.getByText('Informe o e-mail')).toBeInTheDocument()
    expect(screen.getByText('Informe a cidade')).toBeInTheDocument()
  })

  it('cria um cliente e exibe notificação de sucesso', async () => {
    await open('/clientes/novo')
    await userEvent.type(await screen.findByLabelText('Nome completo'), 'Maria Teste')
    await userEvent.type(screen.getByLabelText('E-mail'), 'maria.teste@email.com')
    await userEvent.type(screen.getByLabelText('Telefone'), '11987654321')
    await userEvent.type(screen.getByLabelText('Cidade'), 'Cotia')
    await userEvent.type(screen.getByLabelText('UF'), 'sp')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Cliente cadastrado com sucesso')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Clientes' })).toBeInTheDocument()
  })
})

describe('fluxo de pedidos', () => {
  it('valida o total e exige cliente', async () => {
    localStorage.setItem('backoffice:user', JSON.stringify({ name: 'Gustavo', email: DEMO_USER.email, role: 'Administrador' }))
    renderWithProviders(<App />, { route: '/pedidos/novo' })
    await userEvent.click(await screen.findByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Selecione um cliente')).toBeInTheDocument()
    expect(screen.getByText('Informe um valor numérico')).toBeInTheDocument()
  })

  it('lista pedidos e ordena por total', async () => {
    localStorage.setItem('backoffice:user', JSON.stringify({ name: 'Gustavo', email: DEMO_USER.email, role: 'Administrador' }))
    renderWithProviders(<App />, { route: '/pedidos' })
    await screen.findByRole('table', { name: 'Lista de pedidos' })
    await userEvent.click(screen.getByRole('button', { name: /total/i }))
    await waitFor(() => expect(screen.getByRole('columnheader', { name: /total/i })).toHaveAttribute('aria-sort', 'ascending'))
  })
})
