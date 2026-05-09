insert into itsm_ops.app_users (username, email, full_name, role)
values
  ('krisna', 'admin@itsm.local', 'Krisna Rizki', 'admin'),
  ('heri', 'leader@itsm.local', 'Heri Hermawan', 'leader')
on conflict (email) do update
set
  username = excluded.username,
  full_name = excluded.full_name,
  role = excluded.role,
  updated_at = now();

insert into itsm_ops.team_members (email, full_name, employee_initial, telegram_username, app_scope)
values
  ('krisna@company.com', 'Krisna Rizki', 'krd', 'krisna_ops', '{"UTO","MIT"}'),
  ('heri@company.com', 'Heri Hermawan', 'hh', 'heri_ops', '{"IDMT","MIT"}'),
  ('andri@company.com', 'Andri Budi Santoso', 'abs', 'andri_ops', '{"UTO","IDMT"}')
on conflict (employee_initial) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  telegram_username = excluded.telegram_username,
  app_scope = excluded.app_scope;

insert into itsm_ops.telegram_groups (name, telegram_chat_id, project_name, project_code, sla_minutes, active)
values
  ('MSO5 UTO', '-100111111', 'UT Online', 'UTO', 15, true),
  ('MSO5 MyTech', '-100222222', 'MyTech', 'MIT', 10, true),
  ('MSO5 IDMT', '-100333333', 'Identity Management', 'IDMT', 15, true)
on conflict (telegram_chat_id) do update
set
  name = excluded.name,
  project_name = excluded.project_name,
  project_code = excluded.project_code,
  sla_minutes = excluded.sla_minutes,
  active = excluded.active;
