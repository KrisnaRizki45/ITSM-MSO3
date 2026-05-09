import { classifyTelegramMessage } from "./parser.js";
import { getGroups, storeTelegramEvent } from "./ticket-service.js";

export async function processTelegramUpdate(update) {
  const message = update.message || update.edited_message;
  if (!message?.text) {
    return { accepted: true, reason: "non-text-message" };
  }

  const chatId = String(message.chat.id);
  const groups = await getGroups();
  const group = groups.find((item) => String(item.telegram_chat_id) === chatId);
  const knownApps = groups.map((item) => String(item.project_code || "").toUpperCase()).filter(Boolean);
  const parsed = classifyTelegramMessage(message.text, knownApps);

  const event = {
    telegram_chat_id: chatId,
    telegram_message_id: String(message.message_id),
    group_id: group?.id || null,
    sender_name: [message.from?.first_name, message.from?.last_name].filter(Boolean).join(" ") || message.from?.username || "Unknown",
    sender_username: message.from?.username || null,
    message_text: message.text,
    detected_type: parsed.type,
    app_initial: parsed.appInitial || group?.project_code || null,
    solver_initial: parsed.solverInitial || null,
    pickup_keyword: parsed.type === "pickup" ? parsed.keyword : null,
    resolve_keyword: parsed.type === "resolve" ? parsed.keyword : null,
    raw_payload: update,
  };

  const saved = await storeTelegramEvent(event);
  return { accepted: true, parsed, saved };
}
