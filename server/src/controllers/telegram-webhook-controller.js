import { getBot } from "../bot/index.js";

export async function handleTelegramWebhook(req, res, next) {
  try {
    const bot = getBot();
    if (!bot) {
      return res.status(503).json({ message: "Telegram bot is not initialized" });
    }

    await bot.handleUpdate(req.body);
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}
