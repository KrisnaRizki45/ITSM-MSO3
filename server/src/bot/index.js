import { Telegraf } from "telegraf";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { registerCommands } from "./commands.js";
import { processTelegramMessage } from "../services/bot-event-service.js";
import { isMongoConnected } from "../config/mongo.js";

let botInstance = null;

export function getBot() {
  return botInstance;
}

export async function setupBot() {
  if (!env.telegramBotToken) {
    logger.warn("Telegram bot token not configured, bot startup skipped");
    return null;
  }

  if (!env.mongodbUri) {
    logger.warn("MongoDB URI not configured, bot startup skipped to avoid buffering ticket writes");
    return null;
  }

  if (!isMongoConnected()) {
    logger.warn("MongoDB is not connected, bot startup skipped");
    return null;
  }

  if (botInstance) return botInstance;

  const bot = new Telegraf(env.telegramBotToken);

  registerCommands(bot);

  bot.on("message", async (ctx, next) => {
    try {
      await processTelegramMessage(ctx.message);
    } catch (error) {
      logger.error({ err: error }, "Failed processing Telegram message");
    }
    return next();
  });

  if (env.botMode === "webhook" && env.botWebhookUrl) {
    await bot.telegram.setWebhook(`${env.botWebhookUrl}/api/telegram/webhook`, {
      secret_token: env.telegramWebhookSecret || undefined,
    });
  } else {
    await bot.launch();
  }

  botInstance = bot;
  logger.info({ botMode: env.botMode }, "Telegram bot started");
  return bot;
}
