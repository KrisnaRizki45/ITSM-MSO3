import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const colors = ["#4b67ff", "#3eb8b2", "#f3b84b", "#f0695f", "#7e8ef1"];

export function ChartsPanel({ overview }) {
  const byProject = overview?.charts?.byProject || [];
  const bySolver = overview?.charts?.bySolver || [];

  return (
    <section className="chart-grid">
      <div className="panel">
        <div className="panel__header">
          <div>
            <h3>Distribusi tiket per aplikasi</h3>
            <p>Melihat beban operasional dari grup Telegram yang aktif.</p>
          </div>
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byProject}>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d9e0f0" />
              <XAxis dataKey="name" stroke="#7b89a8" />
              <YAxis stroke="#7b89a8" />
              <Tooltip />
              <Bar dataKey="total" radius={[14, 14, 0, 0]}>
                {byProject.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <h3>Produktivitas personel</h3>
            <p>Pickup dan resolve yang terhitung berdasarkan inisial agent.</p>
          </div>
        </div>
        <div className="solver-list">
          {bySolver.map((solver) => (
            <article key={solver.name} className="solver-card">
              <div>
                <strong>{solver.name}</strong>
                <p>{solver.pickup} pickup</p>
              </div>
              <div className="solver-card__stats">
                <span>{solver.resolved} resolved</span>
                <strong>{solver.sla}% SLA</strong>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
