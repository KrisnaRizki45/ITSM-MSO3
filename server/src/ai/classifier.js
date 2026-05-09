import OpenAI from "openai";
import { env } from "../config/env.js";

const fallbackRules = [
  { keyword: "unlock foto", category: "Evidence", tags: ["photo", "evidence"], severity: "medium" },
  { keyword: "reset otp", category: "OTP", tags: ["otp", "auth"], severity: "medium" },
  { keyword: "tidak bisa login", category: "Authentication", tags: ["auth", "login"], severity: "high" },
  { keyword: "gagal", category: "Transaction", tags: ["transaction"], severity: "high" },
  { keyword: "lambat", category: "Performance", tags: ["performance"], severity: "medium" },
];

const client = env.openAiApiKey ? new OpenAI({ apiKey: env.openAiApiKey }) : null;

export async function classifySymptom(rawText) {
  const normalized = rawText.toLowerCase();
  const fallback = fallbackRules.find((item) => normalized.includes(item.keyword));

  if (!client) {
    return {
      symptom: fallback?.keyword || rawText.split("\n")[0].slice(0, 120),
      aiCategory: fallback?.category || "General",
      aiTags: fallback?.tags || ["general"],
      severity: fallback?.severity || "medium",
      aiConfidence: fallback ? 0.72 : 0.4,
    };
  }

  const response = await client.responses.create({
    model: "gpt-5-mini",
    input: [
      {
        role: "system",
        content:
          "Classify IT operational incident text into symptom, short aiCategory, aiTags array, severity(low|medium|high), confidence(0-1). Return JSON only.",
      },
      {
        role: "user",
        content: rawText,
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "incident_classification",
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            symptom: { type: "string" },
            aiCategory: { type: "string" },
            aiTags: { type: "array", items: { type: "string" } },
            severity: { type: "string" },
            aiConfidence: { type: "number" },
          },
          required: ["symptom", "aiCategory", "aiTags", "severity", "aiConfidence"],
        },
      },
    },
  });

  const parsed = JSON.parse(response.output_text);
  return parsed;
}
