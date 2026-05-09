import { useMemo } from "react";
import { KpiCard } from "../components/KpiCard";
import { ChartsPanel } from "../components/ChartsPanel";
import { TicketTable } from "../components/TicketTable";

export function DashboardPage({ overview, tickets }) {
  const safeOverview = overview?.summary && overview?.charts
    ? overview
    : {
        summary: {
          totalTickets: 0,
          openTickets: 0,
          resolvedToday: 0,
          slaHitRate: 0,
          avgResponseMinutes: 0,
        },
        charts: {
          byProject: [],
          bySolver: [],
        },
      };
  const latestTickets = useMemo(() => tickets.slice(0, 6), [tickets]);

  return (
    <div className="page-grid">
      <section className="hero">
        <div>
          <p className="eyebrow">Ticketing automation</p>
          <h2>Monitoring operasional berbasis grup Telegram dan SLA otomatis</h2>
          <span>
            Pickup akan terhitung dari kata seperti <strong>oncek</strong> dan resolve dari format seperti{" "}
            <strong>MIT -krd</strong>.
          </span>
        </div>
      </section>

      <section className="kpi-grid">
        <KpiCard label="Total tiket" value={safeOverview.summary.totalTickets} help="Seluruh tiket yang tercatat" />
        <KpiCard label="Open tiket" value={safeOverview.summary.openTickets} help="Butuh pickup atau resolve" accent="amber" />
        <KpiCard label="Resolved hari ini" value={safeOverview.summary.resolvedToday} help="Tiket selesai hari ini" accent="teal" />
        <KpiCard label="SLA hit rate" value={`${safeOverview.summary.slaHitRate}%`} help={`Rata-rata response ${safeOverview.summary.avgResponseMinutes} menit`} accent="rose" />
      </section>

      <ChartsPanel overview={safeOverview} />
      <TicketTable tickets={latestTickets} />
    </div>
  );
}

export default DashboardPage;
