export function getOtpWindow(date = new Date()) {
  const current = new Date(date);
  current.setSeconds(0, 0);
  const next = new Date(current.getTime() + 60000);
  return {
    validFrom: current.toISOString(),
    expiresAt: next.toISOString(),
    secondsRemaining: Math.max(1, Math.ceil((next.getTime() - date.getTime()) / 1000)),
  };
}

function hashSeed(seed) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 1000000;
  }
  return String(hash).padStart(6, "0");
}

export function buildDeterministicOtp(email, validFrom) {
  return hashSeed(`${email}:${validFrom}`);
}
