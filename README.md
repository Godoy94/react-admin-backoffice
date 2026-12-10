# Backoffice Varejo — React Admin

Painel administrativo (backoffice) de varejo feito com **React 18 + TypeScript + Vite**: login simulado com rotas protegidas, dashboard com indicadores e gráficos, e CRUD completo de **clientes** e **pedidos** com tabelas, busca, filtros, ordenação e paginação. Tudo roda localmente, sem chaves de API: os dados vêm de uma API simulada em memória com latência artificial.

[![CI](https://github.com/Godoy94/react-admin-backoffice/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-admin-backoffice/actions/workflows/ci.yml)

![Dashboard do backoffice](docs/screenshot.png)

## Funcionalidades

- **Login simulado** com rotas protegidas (redireciona para o login e volta à página pedida). As credenciais de demonstração aparecem na própria tela de login:
  - E-mail: `admin@varejo.com`
  - Senha: `admin123`
- **Layout com menu lateral**, barra superior com o usuário logado e menu recolhível em telas pequenas.
- **Dashboard** com KPIs (receita, pedidos, ticket médio, clientes ativos), gráfico de receita por mês, gráfico de pedidos por status e pedidos recentes.
- **Clientes e pedidos (CRUD)** com tabelas que oferecem:
  - paginação, ordenação por coluna, busca (ignora acentos) e filtro por status;
  - estado da tabela guardado na URL (link compartilhável, botão voltar funciona);
  - exclusão com confirmação e regras de negócio (e-mail único, cliente com pedidos não pode ser excluído).
- **Formulários** com validação usando **React Hook Form + Zod** e mensagens em português.
- **API simulada** em memória (clientes, pedidos, dashboard e autenticação) com latência, consumida via **TanStack Query** (cache, invalidação, estados de carregamento e erro).
- **Notificações (toasts)** de sucesso, erro e informação.
- **Responsivo e acessível**: tabelas viram cartões no celular, navegação por teclado, `aria-*`, link "pular para o conteúdo" e foco visível.
- **Testes** unitários e de integração com Vitest + Testing Library.

| Login | Clientes |
| --- | --- |
| ![Tela de login](docs/login.png) | ![Lista de clientes](docs/clientes.png) |

## Stack

- React 18, TypeScript, Vite
- React Router 6
- TanStack Query 5
- React Hook Form + Zod
- Recharts
- Vitest + Testing Library
- ESLint (typescript-eslint, react-hooks)
- GitHub Actions (CI)

## Estrutura de pastas

```
src/
├── components/   # Layout, DataTable, Pagination, FormField, ConfirmDialog, ...
├── context/      # AuthContext e ToastContext
├── hooks/        # queries (TanStack Query), useListParams, useDebounce
├── pages/        # Login, Dashboard, Clientes, Pedidos e formulários
├── services/     # API simulada (api.ts) e dados de exemplo (seed.ts)
├── types/        # Tipos do domínio
├── utils/        # Formatação, schemas Zod, consulta de tabelas, rótulos
└── test/         # Setup do Vitest e helpers de teste
```

## Como rodar

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5173
npm test         # executa os testes
npm run lint     # verifica o código com ESLint
npm run build    # gera a build de produção em dist/
npm run preview  # serve a build localmente
```

> Os dados são gerados na memória e reiniciados a cada recarregamento da página.

## Licença

Projeto de portfólio, uso livre para estudo.
