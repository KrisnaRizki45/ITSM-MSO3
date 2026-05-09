import cors from "cors";
import express from "express";
import morgan from "morgan";
import { setupBot } from "./bot/index.js";
import { connectMongo } from "./config/mongo.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { startSlaAlertJob } from "./jobs/sla-alert-job.js";
import { authRouter } from "./routes/auth.js";
import { healthRouter } from "./routes/health.js";
import { telegramRouter } from "./routes/telegram.js";
import { ticketsRouter } from "./routes/tickets.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api", ticketsRouter);
app.use("/api/telegram", telegramRouter);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: error.message || "Internal server error",
  });
});

app.listen(env.port, async () => {
  logger.info(`API running on http://localhost:${env.port}`);

  try {
    const mongoReady = await connectMongo();

    if (mongoReady) {
      await setupBot();
      startSlaAlertJob();
    } else {
      logger.warn("Bot and SLA cron skipped because MongoDB is not available");
    }
  } catch (error) {
    logger.error({ err: error }, "Startup dependencies failed after API boot");
  }
});
