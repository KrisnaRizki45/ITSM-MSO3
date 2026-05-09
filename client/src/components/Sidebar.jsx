import { LayoutDashboard, Ticket, BarChart3, Users, Settings, Bot } from "lucide-react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tickets", label: "Arsip Tiket", icon: Ticket },
  { to: "/analytics", label: "Laporan SLA", icon: BarChart3 },
  { to: "/team", label: "Tim Operasional", icon: Users },
  { to: "/bot", label: "Telegram Bot", icon: Bot },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">I</div>
        <div>
          <strong>ITSM Ops</strong>
          <p>MSO Ticketing</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar__link ${isActive ? "is-active" : ""}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <p>Pickup parser</p>
        <strong>`oncek` / `oncheck`</strong>
        <p>Resolve parser</p>
        <strong>`MIT -krd`</strong>
      </div>
    </aside>
  );
}
