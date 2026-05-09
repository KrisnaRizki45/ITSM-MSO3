export function KpiCard({ label, value, help, accent = "blue" }) {
  return (
    <article className={`kpi-card kpi-card--${accent}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{help}</span>
    </article>
  );
}
