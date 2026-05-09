export function generateTicketId(date = new Date()) {
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(Math.random() * 9000 + 1000);
  return `TKT-${datePart}-${randomPart}`;
}
