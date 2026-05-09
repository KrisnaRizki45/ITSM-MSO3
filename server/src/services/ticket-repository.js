import { Ticket } from "../models/Ticket.js";

export async function createTicket(doc) {
  return Ticket.create(doc);
}

export async function findLatestOpenTicketByGroup(groupId) {
  return Ticket.findOne({
    groupId,
    status: { $in: ["open", "picked_up"] },
  }).sort({ createdAt: -1 });
}

export async function updateTicketById(ticketId, patch) {
  return Ticket.findOneAndUpdate({ ticketId }, patch, { new: true });
}

export async function searchTickets(query = {}) {
  return Ticket.find(query).sort({ createdAt: -1 }).limit(50);
}

export async function getLeaderboard() {
  return Ticket.aggregate([
    { $match: { status: "resolved", solverInitial: { $ne: null } } },
    {
      $group: {
        _id: "$solverInitial",
        totalResolved: { $sum: 1 },
        avgResolutionSLA: { $avg: "$resolutionSLA" },
      },
    },
    { $sort: { totalResolved: -1 } },
    { $limit: 10 },
  ]);
}

function buildRangeFilter(period = "today") {
  const now = new Date();
  const start = new Date(now);

  if (period === "monthly") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else if (period === "weekly") {
    const day = start.getDay();
    const diff = (day + 6) % 7;
    start.setDate(start.getDate() - diff);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setHours(0, 0, 0, 0);
  }

  return { createdAt: { $gte: start, $lte: now } };
}

export async function getTicketReport(period = "today") {
  const filter = buildRangeFilter(period);
  const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).lean();

  const summary = tickets.reduce(
    (acc, ticket) => {
      acc.total += 1;
      if (ticket.status === "open") acc.open += 1;
      if (ticket.status === "picked_up") acc.ongoing += 1;
      if (ticket.status === "resolved") acc.resolved += 1;
      if (ticket.responseSLA != null) acc.responseTotal += ticket.responseSLA;
      if (ticket.resolutionSLA != null) acc.resolutionTotal += ticket.resolutionSLA;
      return acc;
    },
    { total: 0, open: 0, ongoing: 0, resolved: 0, responseTotal: 0, resolutionTotal: 0 },
  );

  return {
    period,
    tickets,
    summary: {
      total: summary.total,
      open: summary.open,
      ongoing: summary.ongoing,
      resolved: summary.resolved,
      avgResponse: summary.total ? Math.round(summary.responseTotal / summary.total) : 0,
      avgResolution: summary.total ? Math.round(summary.resolutionTotal / summary.total) : 0,
    },
  };
}

export async function getUserStats(identifier) {
  const regex = new RegExp(identifier, "i");
  const tickets = await Ticket.find({
    $or: [{ solverInitial: regex }, { solverTelegram: regex }, { reporterUsername: regex }, { reporterName: regex }],
  })
    .sort({ createdAt: -1 })
    .lean();

  const resolved = tickets.filter((ticket) => ticket.status === "resolved");
  const avgResolution = resolved.length
    ? Math.round(resolved.reduce((sum, ticket) => sum + (ticket.resolutionSLA || 0), 0) / resolved.length)
    : 0;

  return {
    identifier,
    total: tickets.length,
    resolved: resolved.length,
    open: tickets.filter((ticket) => ticket.status === "open").length,
    ongoing: tickets.filter((ticket) => ticket.status === "picked_up").length,
    avgResolution,
    latest: tickets.slice(0, 10),
  };
}

export async function getAppStats(appCode) {
  const regex = new RegExp(`^${appCode}$`, "i");
  const tickets = await Ticket.find({ app: regex }).sort({ createdAt: -1 }).lean();
  const resolved = tickets.filter((ticket) => ticket.status === "resolved");

  return {
    appCode: appCode.toUpperCase(),
    total: tickets.length,
    resolved: resolved.length,
    open: tickets.filter((ticket) => ticket.status === "open").length,
    ongoing: tickets.filter((ticket) => ticket.status === "picked_up").length,
    avgResponse: resolved.length
      ? Math.round(resolved.reduce((sum, ticket) => sum + (ticket.responseSLA || 0), 0) / resolved.length)
      : 0,
    avgResolution: resolved.length
      ? Math.round(resolved.reduce((sum, ticket) => sum + (ticket.resolutionSLA || 0), 0) / resolved.length)
      : 0,
    latest: tickets.slice(0, 10),
  };
}

export async function getMonitoringSnapshot() {
  const now = new Date();
  const tickets = await Ticket.find({ status: { $in: ["open", "picked_up"] } }).sort({ createdAt: -1 }).lean();

  const open = tickets.filter((ticket) => ticket.status === "open");
  const ongoing = tickets.filter((ticket) => ticket.status === "picked_up");
  const unpicked = open.filter((ticket) => Math.round((now.getTime() - new Date(ticket.createdAt).getTime()) / 60000) > 10);
  const late = tickets.filter((ticket) => Math.round((now.getTime() - new Date(ticket.createdAt).getTime()) / 60000) > 30);

  return {
    open,
    ongoing,
    unpicked,
    late,
  };
}

export async function getAiInsight() {
  const tickets = await Ticket.find({}).sort({ createdAt: -1 }).limit(200).lean();
  if (!tickets.length) {
    return {
      topIssue: "-",
      topApp: "-",
      avgResolution: 0,
      slowestResolver: "-",
      busiestGroup: "-",
    };
  }

  const issueCounter = new Map();
  const appCounter = new Map();
  const groupCounter = new Map();
  const resolverMap = new Map();

  for (const ticket of tickets) {
    issueCounter.set(ticket.aiCategory || "General", (issueCounter.get(ticket.aiCategory || "General") || 0) + 1);
    appCounter.set(ticket.app || "UNKNOWN", (appCounter.get(ticket.app || "UNKNOWN") || 0) + 1);
    groupCounter.set(ticket.groupName || "Unknown Group", (groupCounter.get(ticket.groupName || "Unknown Group") || 0) + 1);

    if (ticket.solverInitial && ticket.resolutionSLA != null) {
      const current = resolverMap.get(ticket.solverInitial) || { total: 0, count: 0 };
      current.total += ticket.resolutionSLA;
      current.count += 1;
      resolverMap.set(ticket.solverInitial, current);
    }
  }

  const topIssue = [...issueCounter.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
  const topApp = [...appCounter.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
  const busiestGroup = [...groupCounter.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  const resolverAverages = [...resolverMap.entries()].map(([name, value]) => ({
    name,
    avg: Math.round(value.total / value.count),
  }));

  const slowestResolver = resolverAverages.sort((a, b) => b.avg - a.avg)[0]?.name || "-";
  const resolvedTickets = tickets.filter((ticket) => ticket.resolutionSLA != null);
  const avgResolution = resolvedTickets.length
    ? Math.round(resolvedTickets.reduce((sum, ticket) => sum + ticket.resolutionSLA, 0) / resolvedTickets.length)
    : 0;

  return {
    topIssue,
    topApp,
    avgResolution,
    slowestResolver,
    busiestGroup,
  };
}
