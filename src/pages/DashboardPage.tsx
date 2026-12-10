import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { KpiCard } from '../components/KpiCard'
import { PageHeader } from '../components/PageHeader'
import { Loading, QueryError } from '../components/QueryState'
import { StatusBadge } from '../components/StatusBadge'
import { statusLabel } from '../utils/labels'
import { useDashboard } from '../hooks/queries'
import { formatCurrency, formatDate, formatOrderNumber } from '../utils/format'
import { Link } from 'react-router-dom'

const compact = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export default function DashboardPage() {
  const { data, isPending, isError, refetch } = useDashboard()

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Visão geral das vendas dos últimos 6 meses." />
      {isPending && <Loading />}
      {isError && <QueryError onRetry={() => void refetch()} />}
      {data && (
        <>
          <section className="kpi-grid" aria-label="Indicadores">
            <KpiCard label="Receita total" value={formatCurrency(data.revenue)} hint="Exclui pedidos cancelados" />
            <KpiCard label="Pedidos" value={String(data.orders)} hint="Todos os status" />
            <KpiCard label="Ticket médio" value={formatCurrency(data.averageTicket)} />
            <KpiCard label="Clientes ativos" value={String(data.activeCustomers)} />
          </section>

          <section className="grid-2">
            <article className="card" aria-labelledby="chart-revenue">
              <h2 id="chart-revenue">Receita por mês</h2>
              <div className="chart" role="img" aria-label="Gráfico de área com a receita mensal">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={data.revenueByMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" tickLine={false} />
                    <YAxis domain={[0, (max: number) => Math.ceil(max / 10000) * 10000]} tickCount={4} tickFormatter={(v: number) => `${compact.format(v / 1000)}k`} tickLine={false} axisLine={false} width={48} />
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                    <Area type="monotone" dataKey="receita" name="Receita" stroke="#4f46e5" strokeWidth={2} fill="url(#rev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="card" aria-labelledby="chart-status">
              <h2 id="chart-status">Pedidos por status</h2>
              <div className="chart" role="img" aria-label="Gráfico de barras com pedidos por status">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={data.ordersByStatus.map((s) => ({ ...s, label: statusLabel(s.status) }))}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} interval={0} tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={30} />
                    <Tooltip />
                    <Bar dataKey="total" name="Pedidos" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </section>

          <section className="card" aria-labelledby="recent">
            <div className="card__head">
              <h2 id="recent">Pedidos recentes</h2>
              <Link to="/pedidos">Ver todos</Link>
            </div>
            <ul className="recent">
              {data.recentOrders.map((o) => (
                <li key={o.id}>
                  <div>
                    <strong>{formatOrderNumber(o.number)}</strong> · {o.customerName}
                    <small>{formatDate(o.createdAt)}</small>
                  </div>
                  <StatusBadge status={o.status} />
                  <span className="recent__total">{formatCurrency(o.total)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  )
}
