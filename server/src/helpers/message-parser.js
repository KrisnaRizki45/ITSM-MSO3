import { detectApp } from "./app-detector.js";

const pickupRegex = /\b(oncek|oncheck|oncek rekan|otw cek)\b/i;
const resolveRegex = /\b(silahkan cek kembali|silakan cek kembali|done|selesai)\b/i;
const solverRegex = /\b([A-Z]{2,5})\s*-\s*([a-z]{2,6})\b/;

export function classifyOperationalMessage(text = "") {
  const normalized = text.trim();
  const pickupMatch = normalized.match(pickupRegex);
  if (pickupMatch) {
    const solver = normalized.match(solverRegex);
    return {
      type: "pickup",
      pickupKeyword: pickupMatch[1],
      app: solver?.[1] || detectApp(normalized),
      solverInitial: solver?.[2]?.toLowerCase() || null,
    };
  }

  const resolveMatch = normalized.match(resolveRegex);
  if (resolveMatch) {
    const solver = normalized.match(solverRegex);
    return {
      type: "resolve",
      resolveKeyword: resolveMatch[1],
      app: solver?.[1] || detectApp(normalized),
      solverInitial: solver?.[2]?.toLowerCase() || null,
    };
  }

  return {
    type: "report",
    app: detectApp(normalized),
  };
}
