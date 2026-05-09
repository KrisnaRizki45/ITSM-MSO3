const pickupKeywords = ["oncek", "oncheck", "oncek rekan", "oncheck rekan", "otw cek"];
const resolveKeywords = [
  "silahkan cek kembali",
  "silakan cek kembali",
  "mohon dicek kembali",
  "sudah kami tindak lanjuti",
];

export function detectPickup(text = "") {
  const normalized = text.toLowerCase().trim();
  const keyword = pickupKeywords.find((item) => normalized.includes(item));
  if (!keyword) return null;
  return { keyword };
}

export function detectResolve(text = "", knownApps = []) {
  const normalized = text.toLowerCase().trim();
  const hasResolveKeyword = resolveKeywords.some((item) => normalized.includes(item));
  if (!hasResolveKeyword) return null;

  const appRegex = /\b([a-z]{2,6})\s*-\s*([a-z]{2,6})\b/i;
  const match = text.match(appRegex);
  const appInitial = match?.[1]?.toUpperCase() || null;
  const solverInitial = match?.[2]?.toLowerCase() || null;

  if (!appInitial || !solverInitial) {
    return {
      keyword: resolveKeywords.find((item) => normalized.includes(item)),
      appInitial: null,
      solverInitial: null,
      confidence: "low",
    };
  }

  const appMatched = !knownApps.length || knownApps.includes(appInitial);

  return {
    keyword: resolveKeywords.find((item) => normalized.includes(item)),
    appInitial,
    solverInitial,
    confidence: appMatched ? "high" : "medium",
  };
}

export function classifyTelegramMessage(text = "", knownApps = []) {
  const pickup = detectPickup(text);
  if (pickup) return { type: "pickup", ...pickup };

  const resolve = detectResolve(text, knownApps);
  if (resolve) return { type: "resolve", ...resolve };

  return { type: "unknown" };
}
