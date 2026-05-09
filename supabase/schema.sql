create extension if not exists "pgcrypto";

create schema if not exists itsm_ops;

grant usage on schema itsm_ops to anon, authenticated, service_role;
grant all on all tables in schema itsm_ops to service_role;
grant all on all sequences in schema itsm_ops to service_role;
grant all on all routines in schema itsm_ops to service_role;

create table if not exists itsm_ops.app_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  username text unique,
  email text not null unique,
  full_name text not null,
  role text not null default 'operator' check (role in ('admin', 'leader', 'operator', 'viewer')),
  password_hash text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists itsm_ops.auth_otp_codes (
  id bigint generated always as identity primary key,
  user_email text not null unique,
  otp_code text not null,
  valid_from timestamptz not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create table if not exists itsm_ops.team_members (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  full_name text not null,
  telegram_username text,
  employee_initial text not null unique,
  app_scope text[],
  created_at timestamptz not null default now()
);

create table if not exists itsm_ops.telegram_groups (
  id bigint generated always as identity primary key,
  name text not null,
  telegram_chat_id text not null unique,
  project_name text not null,
  project_code text not null,
  sla_minutes integer not null default 15,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists itsm_ops.tickets (
  id text primary key,
  subject text not null,
  description text,
  reporter_name text not null,
  reporter_contact text,
  project_code text not null,
  priority text not null default 'P3' check (priority in ('P1', 'P2', 'P3', 'P4')),
  status text not null default 'open' check (status in ('open', 'picked_up', 'resolved', 'closed', 'cancelled')),
  group_id bigint references itsm_ops.telegram_groups(id) on delete set null,
  solver_member_id uuid references itsm_ops.team_members(id) on delete set null,
  solver_name text,
  solver_initial text,
  app_initial text,
  pickup_phrase text,
  resolve_phrase text,
  created_at timestamptz not null default now(),
  picked_up_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  sla_target_minutes integer not null default 15
);

create table if not exists itsm_ops.telegram_events (
  id bigint generated always as identity primary key,
  group_id bigint references itsm_ops.telegram_groups(id) on delete set null,
  telegram_chat_id text not null,
  telegram_message_id text not null,
  sender_name text,
  sender_username text,
  message_text text not null,
  detected_type text not null default 'unknown' check (detected_type in ('unknown', 'pickup', 'resolve', 'report')),
  app_initial text,
  solver_initial text,
  pickup_keyword text,
  resolve_keyword text,
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

create or replace function itsm_ops.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_app_users_updated_at on itsm_ops.app_users;
create trigger trg_app_users_updated_at
before update on itsm_ops.app_users
for each row
execute function itsm_ops.set_updated_at();

create or replace view itsm_ops.ticket_dashboard_overview as
select json_build_object(
  'summary', json_build_object(
    'totalTickets', (select count(*) from itsm_ops.tickets),
    'openTickets', (select count(*) from itsm_ops.tickets where status in ('open', 'picked_up')),
    'resolvedToday', (select count(*) from itsm_ops.tickets where resolved_at::date = current_date),
    'slaHitRate', coalesce((
      select round(
        100.0 * count(*) filter (where picked_up_at is not null and extract(epoch from (picked_up_at - created_at)) / 60 <= sla_target_minutes)
        / nullif(count(*) filter (where picked_up_at is not null), 0),
        0
      )
      from itsm_ops.tickets
    ), 0),
    'avgResponseMinutes', coalesce((
      select round(avg(extract(epoch from (picked_up_at - created_at)) / 60), 0)
      from itsm_ops.tickets
      where picked_up_at is not null
    ), 0)
  ),
  'charts', json_build_object(
    'byProject', coalesce((
      select json_agg(row_to_json(x))
      from (
        select project_code as name, count(*) as total
        from itsm_ops.tickets
        group by project_code
        order by count(*) desc
      ) x
    ), '[]'::json),
    'bySolver', coalesce((
      select json_agg(row_to_json(x))
      from (
        select
          coalesce(solver_name, solver_initial, 'Unassigned') as name,
          count(*) filter (where picked_up_at is not null) as pickup,
          count(*) filter (where resolved_at is not null) as resolved,
          round(
            100.0 * count(*) filter (where picked_up_at is not null and extract(epoch from (picked_up_at - created_at)) / 60 <= sla_target_minutes)
            / nullif(count(*) filter (where picked_up_at is not null), 0),
            0
          ) as sla
        from itsm_ops.tickets
        group by coalesce(solver_name, solver_initial, 'Unassigned')
        order by count(*) filter (where picked_up_at is not null) desc
      ) x
    ), '[]'::json)
  )
) as data;

alter table itsm_ops.app_users enable row level security;
alter table itsm_ops.auth_otp_codes enable row level security;
alter table itsm_ops.team_members enable row level security;
alter table itsm_ops.telegram_groups enable row level security;
alter table itsm_ops.tickets enable row level security;
alter table itsm_ops.telegram_events enable row level security;

drop policy if exists "itsm_ops authenticated read app_users" on itsm_ops.app_users;
create policy "itsm_ops authenticated read app_users"
on itsm_ops.app_users
for select
to authenticated
using (true);

drop policy if exists "itsm_ops authenticated read team_members" on itsm_ops.team_members;
create policy "itsm_ops authenticated read team_members"
on itsm_ops.team_members
for select
to authenticated
using (true);

drop policy if exists "itsm_ops authenticated read telegram_groups" on itsm_ops.telegram_groups;
create policy "itsm_ops authenticated read telegram_groups"
on itsm_ops.telegram_groups
for select
to authenticated
using (true);

drop policy if exists "itsm_ops authenticated read tickets" on itsm_ops.tickets;
create policy "itsm_ops authenticated read tickets"
on itsm_ops.tickets
for select
to authenticated
using (true);

drop policy if exists "itsm_ops authenticated insert tickets" on itsm_ops.tickets;
create policy "itsm_ops authenticated insert tickets"
on itsm_ops.tickets
for insert
to authenticated
with check (true);

drop policy if exists "itsm_ops authenticated update tickets" on itsm_ops.tickets;
create policy "itsm_ops authenticated update tickets"
on itsm_ops.tickets
for update
to authenticated
using (true)
with check (true);

drop policy if exists "itsm_ops authenticated read telegram_events" on itsm_ops.telegram_events;
create policy "itsm_ops authenticated read telegram_events"
on itsm_ops.telegram_events
for select
to authenticated
using (true);

drop policy if exists "itsm_ops deny auth otp direct access" on itsm_ops.auth_otp_codes;
create policy "itsm_ops deny auth otp direct access"
on itsm_ops.auth_otp_codes
for select
to authenticated
using (false);

grant select on itsm_ops.ticket_dashboard_overview to authenticated;

alter table itsm_ops.app_users add column if not exists username text unique;
