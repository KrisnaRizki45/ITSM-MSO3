import { TicketForm } from "../components/TicketForm";
import { TicketTable } from "../components/TicketTable";

export function TicketsPage({ groups, tickets, onCreateTicket }) {
  return (
    <div className="stack">
      <TicketForm groups={groups} onSubmit={onCreateTicket} />
      <TicketTable tickets={tickets} />
    </div>
  );
}

export default TicketsPage;
