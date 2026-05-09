import { mainMenuKeyboard, monitoringKeyboard, reportKeyboard } from "./keyboards.js";
import {
  getAiInsight,
  getAppStats,
  getLeaderboard,
  getMonitoringSnapshot,
  getTicketReport,
  getUserStats,
  searchTickets,
} from "../services/ticket-repository.js";
import { buildStatsSummary } from "../services/bot-event-service.js";

function formatTicketLines(tickets = [], fallback = "Tidak ada data tiket.") {
  if (!tickets.length) return fallback;
  return tickets
    .slice(0, 10)
    .map((item) => {
      const solver = item.solverInitial ? ` | ${item.solverInitial}` : "";
      return `${item.ticketId} | ${item.app || "-"} | ${item.aiCategory || "-"} | ${item.status}${solver}`;
    })
    .join("\n");
}

function formatReportText(report) {
  return [
    `Report ${report.period.toUpperCase()}`,
    "",
    `Total: ${report.summary.total}`,
    `Open: ${report.summary.open}`,
    `Ongoing: ${report.summary.ongoing}`,
    `Resolved: ${report.summary.resolved}`,
    `Avg Response: ${report.summary.avgResponse} menit`,
    `Avg Resolution: ${report.summary.avgResolution} menit`,
    "",
    "Tiket terbaru:",
    formatTicketLines(report.tickets, "Belum ada tiket pada periode ini."),
  ].join("\n");
}

function formatUserStats(stats) {
  return [
    `User Stats: ${stats.identifier}`,
    "",
    `Total tiket terkait: ${stats.total}`,
    `Open: ${stats.open}`,
    `Ongoing: ${stats.ongoing}`,
    `Resolved: ${stats.resolved}`,
    `Avg Resolution: ${stats.avgResolution} menit`,
    "",
    "Aktivitas terbaru:",
    formatTicketLines(stats.latest),
  ].join("\n");
}

function formatAppStats(stats) {
  return [
    `App Stats: ${stats.appCode}`,
    "",
    `Total tiket: ${stats.total}`,
    `Open: ${stats.open}`,
    `Ongoing: ${stats.ongoing}`,
    `Resolved: ${stats.resolved}`,
    `Avg Response: ${stats.avgResponse} menit`,
    `Avg Resolution: ${stats.avgResolution} menit`,
    "",
    "Tiket terbaru:",
    formatTicketLines(stats.latest),
  ].join("\n");
}

async function replyReport(ctx, period) {
  const report = await getTicketReport(period);
  await ctx.reply(formatReportText(report), reportKeyboard());
}

async function replyMonitoring(ctx, type) {
  const snapshot = await getMonitoringSnapshot();
  const tickets = snapshot[type] || [];
  const titles = {
    open: "Open Tickets",
    ongoing: "Ongoing Tickets",
    late: "Late Tickets",
    unpicked: "Unpicked Tickets",
  };

  await ctx.reply(`${titles[type]}\n\n${formatTicketLines(tickets)}`, monitoringKeyboard());
}

export function registerCommands(bot) {
  bot.start(async (ctx) => {
    await ctx.reply(
      [
        "SLA Tracker Bot",
        "",
        "Monitoring, statistik, leaderboard, AI insight, dan ticket search tersedia di private chat.",
        "Gunakan command seperti /report, /mystats, /leaderboard, /open, /late, atau /search.",
      ].join("\n"),
      mainMenuKeyboard(),
    );
  });

  bot.command("report", async (ctx) => {
    const period = ctx.message.text.replace("/report", "").trim().toLowerCase() || "today";
    const normalized = ["today", "weekly", "monthly"].includes(period) ? period : "today";
    await replyReport(ctx, normalized);
  });

  bot.command("mystats", async (ctx) => {
    const summary = await buildStatsSummary();
    await ctx.reply(
      `Open: ${summary.open}\nOngoing: ${summary.ongoing}\nResolved: ${summary.resolved}\nTotal: ${summary.total}`,
      reportKeyboard(),
    );
  });

  bot.command("teamstats", async (ctx) => {
    const report = await getTicketReport("today");
    await ctx.reply(formatReportText(report));
  });

  bot.command("userstats", async (ctx) => {
    const identifier = ctx.message.text.replace("/userstats", "").trim();
    if (!identifier) {
      await ctx.reply("Gunakan format: /userstats krd");
      return;
    }
    const stats = await getUserStats(identifier);
    await ctx.reply(formatUserStats(stats));
  });

  bot.command("appstats", async (ctx) => {
    const appCode = ctx.message.text.replace("/appstats", "").trim();
    if (!appCode) {
      await ctx.reply("Gunakan format: /appstats UTO");
      return;
    }
    const stats = await getAppStats(appCode);
    await ctx.reply(formatAppStats(stats));
  });

  bot.command("search", async (ctx) => {
    const query = ctx.message.text.replace("/search", "").trim();
    if (!query) {
      await ctx.reply("Gunakan format: /search otp atau /search WO053033828");
      return;
    }

    const results = await searchTickets({
      $or: [
        { ticketId: { $regex: query, $options: "i" } },
        { rawText: { $regex: query, $options: "i" } },
        { solverInitial: { $regex: query, $options: "i" } },
        { aiCategory: { $regex: query, $options: "i" } },
      ],
    });

    await ctx.reply(`Hasil pencarian\n\n${formatTicketLines(results)}`);
  });

  bot.command("open", async (ctx) => replyMonitoring(ctx, "open"));
  bot.command("ongoing", async (ctx) => replyMonitoring(ctx, "ongoing"));
  bot.command("late", async (ctx) => replyMonitoring(ctx, "late"));
  bot.command("unpicked", async (ctx) => replyMonitoring(ctx, "unpicked"));

  bot.command("leaderboard", async (ctx) => {
    const rows = await getLeaderboard();
    const text =
      rows
        .map(
          (row, index) =>
            `${index + 1}. ${row._id} - ${row.totalResolved} tiket | avg resolve ${Math.round(row.avgResolutionSLA || 0)} menit`,
        )
        .join("\n") || "Belum ada data leaderboard.";
    await ctx.reply(text);
  });

  bot.command("insight", async (ctx) => {
    const insight = await getAiInsight();
    await ctx.reply(
      [
        "AI Operational Insight",
        "",
        `Most frequent issue: ${insight.topIssue}`,
        `Most problematic app: ${insight.topApp}`,
        `Average resolution: ${insight.avgResolution} menit`,
        `Slowest resolver: ${insight.slowestResolver}`,
        `Busiest group: ${insight.busiestGroup}`,
      ].join("\n"),
    );
  });

  bot.action("menu_monitoring", async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply("Pilih monitoring tiket:", monitoringKeyboard());
  });

  bot.action("menu_statistics", async (ctx) => {
    await ctx.answerCbQuery();
    await replyReport(ctx, "today");
  });

  bot.action("menu_leaderboard", async (ctx) => {
    await ctx.answerCbQuery();
    const rows = await getLeaderboard();
    const text =
      rows
        .map(
          (row, index) =>
            `${index + 1}. ${row._id} - ${row.totalResolved} tiket | avg resolve ${Math.round(row.avgResolutionSLA || 0)} menit`,
        )
        .join("\n") || "Belum ada data leaderboard.";
    await ctx.reply(text);
  });

  bot.action("menu_insight", async (ctx) => {
    await ctx.answerCbQuery();
    const insight = await getAiInsight();
    await ctx.reply(
      [
        "AI Operational Insight",
        "",
        `Most frequent issue: ${insight.topIssue}`,
        `Most problematic app: ${insight.topApp}`,
        `Average resolution: ${insight.avgResolution} menit`,
        `Slowest resolver: ${insight.slowestResolver}`,
        `Busiest group: ${insight.busiestGroup}`,
      ].join("\n"),
    );
  });

  bot.action("menu_search", async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply("Gunakan /search <keyword> untuk mencari tiket, misalnya /search otp atau /search WO053033828");
  });

  bot.action("menu_team", async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply("Gunakan /teamstats, /userstats krd, atau /appstats UTO untuk melihat performa tim.");
  });

  bot.action("report_today", async (ctx) => {
    await ctx.answerCbQuery();
    await replyReport(ctx, "today");
  });

  bot.action("report_weekly", async (ctx) => {
    await ctx.answerCbQuery();
    await replyReport(ctx, "weekly");
  });

  bot.action("report_monthly", async (ctx) => {
    await ctx.answerCbQuery();
    await replyReport(ctx, "monthly");
  });

  bot.action("action_open", async (ctx) => {
    await ctx.answerCbQuery();
    await replyMonitoring(ctx, "open");
  });

  bot.action("action_ongoing", async (ctx) => {
    await ctx.answerCbQuery();
    await replyMonitoring(ctx, "ongoing");
  });

  bot.action("action_late", async (ctx) => {
    await ctx.answerCbQuery();
    await replyMonitoring(ctx, "late");
  });

  bot.action("action_unpicked", async (ctx) => {
    await ctx.answerCbQuery();
    await replyMonitoring(ctx, "unpicked");
  });
}
