const appMappings = [
  { keywords: ["ebis", "ut online", "ut-online"], app: "UTO" },
  { keywords: ["mytech", "mit"], app: "MIT" },
  { keywords: ["idmt", "idm"], app: "IDM" },
  { keywords: ["nadia", "nad"], app: "NAD" },
  { keywords: ["mystaff", "mis"], app: "MIS" },
];

export function detectApp(text = "") {
  const normalized = text.toLowerCase();
  const match = appMappings.find((item) => item.keywords.some((keyword) => normalized.includes(keyword)));
  return match?.app || "UNKNOWN";
}
