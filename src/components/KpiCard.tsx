export function KpiCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <article className="kpi">
      <h3>{label}</h3>
      <p className="kpi__value">{value}</p>
      {hint && <small>{hint}</small>}
    </article>
  )
}
