export function diffMinutes(startAt, endAt) {
  if (!startAt || !endAt) return null;
  const diff = new Date(endAt).getTime() - new Date(startAt).getTime();
  return Math.max(0, Math.round(diff / 60000));
}

export function diffSeconds(startAt, endAt) {
  if (!startAt || !endAt) return null;
  const diff = new Date(endAt).getTime() - new Date(startAt).getTime();
  return Math.max(0, Math.round(diff / 1000));
}

export function formatDuration(minutes) {
  if (minutes === null || minutes === undefined) return "-";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (!hours) return `${mins}m`;
  return `${hours}h ${mins}m`;
}
