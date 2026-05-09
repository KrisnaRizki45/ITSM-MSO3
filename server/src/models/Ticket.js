import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    app: { type: String, index: true },
    symptom: String,
    aiCategory: String,
    aiTags: [String],
    severity: String,
    aiConfidence: Number,
    rawText: { type: String, required: true },
    reporterName: String,
    reporterUsername: String,
    groupName: String,
    groupId: { type: String, index: true },
    groupType: String,
    solverInitial: String,
    solverTelegram: String,
    status: {
      type: String,
      enum: ["open", "picked_up", "resolved", "closed", "duplicate"],
      default: "open",
      index: true,
    },
    createdAt: { type: Date, default: Date.now, index: true },
    pickupAt: Date,
    resolvedAt: Date,
    responseSLA: Number,
    resolutionSLA: Number,
    handlingMinutes: Number,
    telegramMessageId: Number,
    telegramReplyToMessageId: Number,
    duplicateOf: String,
    alertState: {
      pickupAlertSent: { type: Boolean, default: false },
      resolveAlertSent: { type: Boolean, default: false },
    },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

export const Ticket = mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);
