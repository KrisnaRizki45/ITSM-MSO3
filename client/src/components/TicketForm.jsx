import { useState } from "react";

const initialState = {
  id: "",
  subject: "",
  reporter_name: "",
  project_code: "",
  priority: "P3",
  status: "open",
  sla_target_minutes: 15,
};

export function TicketForm({ groups, onSubmit }) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        id: form.id || `TCK-${Date.now()}`,
        created_at: new Date().toISOString(),
      });
      setForm(initialState);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <form className="panel ticket-form" onSubmit={handleSubmit}>
      <div className="panel__header">
        <div>
          <h3>Buat tiket manual</h3>
          <p>Dipakai jika tiket belum sempat dibuat otomatis dari Telegram.</p>
        </div>
      </div>

      <div className="form-grid">
        <label>
          Kode tiket
          <input name="id" value={form.id} onChange={handleChange} placeholder="TCK-20260429-001" />
        </label>

        <label>
          Pelapor
          <input name="reporter_name" value={form.reporter_name} onChange={handleChange} placeholder="Nama user" required />
        </label>

        <label className="form-grid__wide">
          Subject
          <input name="subject" value={form.subject} onChange={handleChange} placeholder="Contoh: Gagal submit order" required />
        </label>

        <label>
          Project
          <select name="project_code" value={form.project_code} onChange={handleChange} required>
            <option value="">Pilih project</option>
            {groups.map((group) => (
              <option key={group.id} value={group.project_code}>
                {group.project_code} - {group.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
            <option value="P4">P4</option>
          </select>
        </label>

        <label>
          Target SLA (menit)
          <input
            name="sla_target_minutes"
            type="number"
            min="1"
            value={form.sla_target_minutes}
            onChange={handleChange}
          />
        </label>
      </div>

      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan tiket"}
      </button>
    </form>
  );
}
