import cron from "node-cron";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { Ticket } from "../models/Ticket.js";
import { getBot } from "../bot/index.js";

function diffMinutes(start, end) {
  return Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
}

async function sendAlert(ticket, message, flag) {
  const bot = getBot();
  if (!bot || !env.supervisorGroupIds.length) return;

  for (const chatId of env.supervisorGroupIds) {
    await bot.telegram.sendMessage(
      chatId,
      `SLA ALERT\n\nTicket: ${ticket.ticketId}\nApp: ${ticket.app}\nSymptom: ${ticket.aiCategory}\n${message}`,
    );
  }

  ticket.alertState[flag] = true;
  await ticket.save();
}

export function startSlaAlertJob() {
  cron.schedule("*/2 * * * *", async () => {
    try {
      const tickets = await Ticket.find({ status: { $in: ["open", "picked_up"] } });
      const now = new Date();

      for (const ticket of tickets) {
        if (
          ticket.status === "open" &&
          !ticket.alertState.pickupAlertSent &&
          diffMinutes(ticket.createdAt, now) > env.slaPickupThresholdMinutes
        ) {
          await sendAlert(ticket, `Pickup SLA exceeded. Current: ${diffMinutes(ticket.createdAt, now)} minutes`, "pickupAlertSent");
        }

        if (
          ticket.status === "picked_up" &&
          !ticket.alertState.resolveAlertSent &&
          diffMinutes(ticket.createdAt, now) > env.slaResolveThresholdMinutes
        ) {
          await sendAlert(ticket, `Resolution SLA exceeded. Current: ${diffMinutes(ticket.createdAt, now)} minutes`, "resolveAlertSent");
        }
      }
    } catch (error) {
      logger.error({ err: error }, "SLA alert job failed");
    }
  });
}
