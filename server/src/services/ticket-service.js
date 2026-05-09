import { db, hasSupabase } from "../config/supabase.js";
import { demoGroups, demoOverview, demoTickets } from "./demo-data.js";
import { diffMinutes } from "../utils/time.js";

function computeTicket(ticket) {
  const responseMinutes = diffMinutes(ticket.created_at, ticket.picked_up_at);
  const resolutionMinutes = diffMinutes(ticket.created_at, ticket.resolved_at);
  const slaStatus =
    responseMinutes === null
      ? "breach-risk"
      : responseMinutes <= ticket.sla_target_minutes
        ? "hit"
        : "breach";

  return {
    ...ticket,
    response_minutes: responseMinutes,
    resolution_minutes: resolutionMinutes,
    sla_status: ticket.status === "resolved" || ticket.status === "picked_up" ? slaStatus : ticket.sla_status,
  };
}

function normalizeOverviewPayload(payload) {
  if (!payload) return demoOverview;
  if (payload.summary && payload.charts) return payload;
  if (payload.data && payload.data.summary && payload.data.charts) return payload.data;
  return demoOverview;
}

export async function getOverview() {
  if (!hasSupabase) return demoOverview;

  const { data, error } = await db().from("ticket_dashboard_overview").select("*").single();
  if (error) throw error;
  return normalizeOverviewPayload(data);
}

export async function getTickets() {
  if (!hasSupabase) return demoTickets.map(computeTicket);

  const { data, error } = await db()
    .from("tickets")
    .select("*, telegram_groups(name, project_code, sla_minutes), team_members(full_name)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  return data.map((item) =>
    computeTicket({
      ...item,
      group_name: item.telegram_groups?.name,
      project_code: item.telegram_groups?.project_code || item.project_code,
      sla_target_minutes: item.telegram_groups?.sla_minutes || item.sla_target_minutes || 15,
      solver_name: item.team_members?.full_name || item.solver_name,
    }),
  );
}

export async function getGroups() {
  if (!hasSupabase) return demoGroups;
  const { data, error } = await db().from("telegram_groups").select("*").order("name");
  if (error) throw error;
  return data;
}

export async function createTicket(payload) {
  if (!hasSupabase) {
    return {
      id: `TCK-${Date.now()}`,
      ...payload,
      status: "open",
      created_at: new Date().toISOString(),
    };
  }

  const { data, error } = await db().from("tickets").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function storeTelegramEvent(event) {
  if (!hasSupabase) {
    return { id: `EVT-${Date.now()}`, ...event };
  }

  const { data, error } = await db().from("telegram_events").insert(event).select("*").single();
  if (error) throw error;
  return data;
}
