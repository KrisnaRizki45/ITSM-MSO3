export function AnalyticsPage({ overview, groups }) {
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <div>
            <h3>Aturan SLA per grup</h3>
            <p>Setiap grup Telegram bisa memiliki target response time yang berbeda.</p>
          </div>
        </div>
        <div className="group-grid">
          {groups.map((group) => (
            <article key={group.id} className="group-card">
              <strong>{group.name}</strong>
              <p>{group.project_code}</p>
              <span>{group.sla_minutes} menit</span>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3>Ringkasan SLA</h3>
            <p>Data ini dibangun dari pickup time dibandingkan target tiap grup.</p>
          </div>
        </div>
        <div className="analytics-copy">
          <p>Hit rate saat ini berada di <strong>{overview.summary.slaHitRate}%</strong>.</p>
          <p>Rata-rata response time tim adalah <strong>{overview.summary.avgResponseMinutes} menit</strong>.</p>
          <p>Halaman ini siap diperluas menjadi export chart, export CSV, dan leaderboard per shift.</p>
        </div>
      </section>
    </div>
  );
}

export default AnalyticsPage;
