import { classifySymptom } from "../ai/classifier.js";
import { logger } from "../config/logger.js";
import { env } from "../config/env.js";
import { appendTicketToSheets } from "../google/sheets-service.js";
import { classifyOperationalMessage } from "../helpers/message-parser.js";
import { generateTicketId } from "../helpers/ticket-id.js";
import {
  createTicket,
  findLatestOpenTicketByGroup,
  searchTickets,
  updateTicketById,
} from "./ticket-repository.js";

function canProcessGroup(groupId) {
  if (!env.botWhitelistGroupIds.length) return true;
  return env.botWhitelistGroupIds.includes(String(groupId));
}

function diffMinutes(start, end) {
  return Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
}

export async function processTelegramMessage(message) {
  const chat = message.chat || {};
  if (chat.type !== "group" && chat.type !== "supergroup") {
    return { handled: false, reason: "non-group-message" };
  }

  if (!canProcessGroup(chat.id)) {
    return { handled: false, reason: "group-not-whitelisted" };
  }

  const rawText = message.text || message.caption || "";
  if (!rawText.trim()) {
    return { handled: false, reason: "empty-message" };
  }

  const classification = classifyOperationalMessage(rawText);

  if (classification.type === "report") {
    const ai = await classifySymptom(rawText);
    const ticket = await createTicket({
      ticketId: generateTicketId(new Date(message.date * 1000)),
      app: classification.app,
      symptom: ai.symptom,
      aiCategory: ai.aiCategory,
      aiTags: ai.aiTags,
      severity: ai.severity,
      aiConfidence: ai.aiConfidence,
      rawText,
      reporterName: [message.from?.first_name, message.from?.last_name].filter(Boolean).join(" "),
      reporterUsername: message.from?.username || null,
      groupName: chat.title,
      groupId: String(chat.id),
      groupType: chat.type,
      status: "open",
      createdAt: new Date(message.date * 1000),
      telegramMessageId: message.message_id,
      telegramReplyToMessageId: message.reply_to_message?.message_id || null,
    });

    await appendTicketToSheets(ticket);
    logger.info({ ticketId: ticket.ticketId, app: ticket.app }, "New ticket recorded from Telegram");
    return { handled: true, type: "report", ticketId: ticket.ticketId };
  }

  const ticket = await findLatestOpenTicketByGroup(String(chat.id));
  if (!ticket) {
    return { handled: false, reason: "no-open-ticket" };
  }

  if (classification.type === "pickup") {
    const updated = await updateTicketById(ticket.ticketId, {
      status: "picked_up",
      solverInitial: classification.solverInitial || ticket.solverInitial,
      solverTelegram: message.from?.username || null,
      pickupAt: new Date(message.date * 1000),
      responseSLA: diffMinutes(ticket.createdAt, new Date(message.date * 1000)),
    });
    return { handled: true, type: "pickup", ticketId: updated.ticketId };
  }

  if (classification.type === "resolve") {
    const resolvedAt = new Date(message.date * 1000);
    const updated = await updateTicketById(ticket.ticketId, {
      status: "resolved",
      solverInitial: classification.solverInitial || ticket.solverInitial,
      solverTelegram: message.from?.username || ticket.solverTelegram,
      resolvedAt,
      resolutionSLA: diffMinutes(ticket.createdAt, resolvedAt),
      handlingMinutes: diffMinutes(ticket.pickupAt || ticket.createdAt, resolvedAt),
    });
    await appendTicketToSheets(updated);
    return { handled: true, type: "resolve", ticketId: updated.ticketId };
  }

  return { handled: false, reason: "unhandled-type" };
}

export async function buildStatsSummary() {
  const tickets = await searchTickets({});
  const open = tickets.filter((item) => item.status === "open").length;
  const ongoing = tickets.filter((item) => item.status === "picked_up").length;
  const resolved = tickets.filter((item) => item.status === "resolved").length;
  return { open, ongoing, resolved, total: tickets.length };
}
