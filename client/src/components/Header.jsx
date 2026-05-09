import { Bell, Search } from "lucide-react";

export function Header({ title, subtitle }) {
  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="topbar__actions">
        <label className="searchbox">
          <Search size={16} />
          <input placeholder="Cari tiket, solver, grup..." />
        </label>

        <button className="icon-button" type="button" aria-label="Notifications">
          <Bell size={18} />
        </button>

        <div className="profile-pill">
          <div className="profile-pill__avatar">KR</div>
          <div>
            <strong>Krisna Rizki</strong>
            <p>Team Ops</p>
          </div>
        </div>
      </div>
    </header>
  );
}
