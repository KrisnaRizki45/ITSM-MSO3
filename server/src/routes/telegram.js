import { Router } from "express";
import { env } from "../config/env.js";
import { handleTelegramWebhook } from "../controllers/telegram-webhook-controller.js";

export const telegramRouter = Router();

telegramRouter.post("/webhook", async (req, res, next) => {
  const secret = req.headers["x-telegram-bot-api-secret-token"];
  if (env.telegramWebhookSecret && secret !== env.telegramWebhookSecret) {
    return res.status(401).json({ message: "Invalid webhook secret" });
  }
  return handleTelegramWebhook(req, res, next);
});
