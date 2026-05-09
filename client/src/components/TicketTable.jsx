import { formatDistanceToNowStrict } from "date-fns";

function formatRelative(value) {
  if (!value) return "-";
  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function TicketTable({ tickets }) {
  return (
    <div className="panel">
      <div className="panel__header">
        <div>
          <h3>Daftar tiket operasional</h3>
          <p>Monitoring pickup, resolve, dan performa SLA berdasarkan grup Telegram.</p>
        </div>
        <button className="ghost-button" type="button">
          Export CSV
        </button>
      </div>

      <div className="table-wrap">
        <table className="ticket-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Project</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Solver</th>
              <th>Response</th>
              <th>SLA</th>
              <th>Dibuat</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>
                <td>
                  <strong>{ticket.project_code}</strong>
                  <p>{ticket.group_name}</p>
                </td>
                <td>{ticket.subject}</td>
                <td>
                  <span className={`status-badge status-badge--${ticket.status}`}>{ticket.status}</span>
                </td>
                <td>{ticket.solver_name || "-"}</td>
                <td>{ticket.response_minutes ? `${ticket.response_minutes} menit` : "-"}</td>
                <td>
                  <span className={`status-badge status-badge--${ticket.sla_status}`}>{ticket.sla_status}</span>
                </td>
                <td>{formatRelative(ticket.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
