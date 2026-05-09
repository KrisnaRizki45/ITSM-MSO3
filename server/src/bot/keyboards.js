import { Markup } from "telegraf";

export function mainMenuKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("Monitoring", "menu_monitoring"), Markup.button.callback("Statistics", "menu_statistics")],
    [Markup.button.callback("Leaderboard", "menu_leaderboard"), Markup.button.callback("AI Insight", "menu_insight")],
    [Markup.button.callback("Ticket Search", "menu_search"), Markup.button.callback("Team Performance", "menu_team")],
  ]);
}

export function monitoringKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("Open", "action_open"), Markup.button.callback("Ongoing", "action_ongoing")],
    [Markup.button.callback("Late", "action_late"), Markup.button.callback("Unpicked", "action_unpicked")],
  ]);
}

export function reportKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("Today", "report_today"), Markup.button.callback("Weekly", "report_weekly")],
    [Markup.button.callback("Monthly", "report_monthly"), Markup.button.callback("Leaderboard", "menu_leaderboard")],
  ]);
}
