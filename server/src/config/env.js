import dotenv from "dotenv";

dotenv.config({ path: "../.env" });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  supabaseDbSchema: process.env.SUPABASE_DB_SCHEMA || "itsm_ops",
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || "",
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || "",
  mongodbUri: process.env.MONGODB_URI || "",
  mongodbDbName: process.env.MONGODB_DB_NAME || "itsm_sla_bot",
  openAiApiKey: process.env.OPENAI_API_KEY || "",
  googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "",
  googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY || "",
  googleSheetsSpreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || "",
  botMode: process.env.BOT_MODE || "polling",
  botWebhookUrl: process.env.BOT_WEBHOOK_URL || "",
  botWhitelistGroupIds: (process.env.BOT_WHITELIST_GROUP_IDS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean),
  supervisorGroupIds: (process.env.BOT_SUPERVISOR_GROUP_IDS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean),
  slaPickupThresholdMinutes: Number(process.env.SLA_PICKUP_THRESHOLD_MINUTES || 10),
  slaResolveThresholdMinutes: Number(process.env.SLA_RESOLVE_THRESHOLD_MINUTES || 30),
};
