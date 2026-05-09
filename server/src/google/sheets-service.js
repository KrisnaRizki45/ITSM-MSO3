import { google } from "googleapis";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

const headerRow = [
  "Ticket ID",
  "App",
  "Symptom",
  "Severity",
  "Reporter",
  "Solver",
  "Group",
  "Created",
  "Pickup",
  "Resolved",
  "Response SLA",
  "Resolution SLA",
  "Status",
  "Raw Text",
];

function getGoogleAuth() {
  if (!env.googleServiceAccountEmail || !env.googlePrivateKey || !env.googleSheetsSpreadsheetId) {
    return null;
  }

  return new google.auth.JWT({
    email: env.googleServiceAccountEmail,
    key: env.googlePrivateKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function ensureSheetExists(sheets, title) {
  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: env.googleSheetsSpreadsheetId,
    fields: "sheets.properties.title",
  });

  const exists = spreadsheet.data.sheets?.some((sheet) => sheet.properties?.title === title);
  if (exists) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: env.googleSheetsSpreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: { title },
          },
        },
      ],
    },
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId: env.googleSheetsSpreadsheetId,
    range: `${title}!A1:N1`,
    valueInputOption: "RAW",
    requestBody: {
      values: [headerRow],
    },
  });
}

function buildRow(ticket) {
  return [
    ticket.ticketId,
    ticket.app,
    ticket.aiCategory,
    ticket.severity,
    ticket.reporterName,
    ticket.solverInitial || "",
    ticket.groupName,
    ticket.createdAt?.toISOString?.() || "",
    ticket.pickupAt?.toISOString?.() || "",
    ticket.resolvedAt?.toISOString?.() || "",
    ticket.responseSLA ?? "",
    ticket.resolutionSLA ?? "",
    ticket.status,
    ticket.rawText,
  ];
}

async function appendRow(sheets, title, row) {
  await ensureSheetExists(sheets, title);
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId: env.googleSheetsSpreadsheetId,
    range: `${title}!A:A`,
  });

  const rows = existing.data.values || [];
  const rowIndex = rows.findIndex((item, index) => index > 0 && item[0] === row[0]);

  if (rowIndex >= 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: env.googleSheetsSpreadsheetId,
      range: `${title}!A${rowIndex + 1}:N${rowIndex + 1}`,
      valueInputOption: "RAW",
      requestBody: {
        values: [row],
      },
    });
    return;
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId: env.googleSheetsSpreadsheetId,
    range: `${title}!A:N`,
    valueInputOption: "RAW",
    requestBody: {
      values: [row],
    },
  });
}

export async function appendTicketToSheets(ticket) {
  const auth = getGoogleAuth();
  if (!auth) return;

  const sheets = google.sheets({ version: "v4", auth });
  const row = buildRow(ticket);
  const sheetNames = ["ALL_TICKETS"];

  if (ticket.app) {
    sheetNames.push(`APP_${String(ticket.app).toUpperCase()}`);
  }

  if (ticket.solverInitial) {
    sheetNames.push(`USER_${String(ticket.solverInitial).toUpperCase()}`);
  }

  for (const sheetName of sheetNames) {
    await appendRow(sheets, sheetName, row);
  }

  logger.info({ ticketId: ticket.ticketId, sheetNames }, "Ticket synced to Google Sheets");
}
