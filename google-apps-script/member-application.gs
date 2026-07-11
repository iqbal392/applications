const SHEET_NAME = "Applications";
const UPLOAD_FOLDER_NAME = "Application Uploads";
// Optional but recommended for deployed Web Apps:
// 1. Copy your Google Sheet ID from its URL.
// 2. Set it in Apps Script Project Settings > Script properties as SPREADSHEET_ID.
//    Or paste it below as a fallback.
const SPREADSHEET_ID = "";

const HEADERS = [
  "submitted_at",
  "full_name",
  "first_name",
  "last_name",
  "email",
  "whatsapp",
  "linkedin",
  "resume",
  "country",
  "participation",
  "strengthen",
  "professional_focus",
  "professional_title",
  "organization_name",
  "sectors",
  "years_experience",
  "building",
  "website_url",
  "headshot",
  "referral_code",
];

function doPost(e) {
  try {
    const data = parsePayload_(e);
    const sheet = getApplicationsSheet_();
    const rowData = {
      ...data,
      resume: uploadApplicationFile_(data.resume, "resume"),
      headshot: uploadApplicationFile_(data.headshot, "headshot"),
    };

    ensureHeaders_(sheet);
    sheet.appendRow(HEADERS.map((header) => toSheetText_(rowData[header])));
    setLinkedInLink_(sheet, rowData.linkedin);
    setFileLink_(sheet, "resume", rowData.resume);
    setFileLink_(sheet, "headshot", rowData.headshot);

    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  }
}

function parsePayload_(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }

  if (e && e.parameter) {
    return e.parameter;
  }

  return {};
}

function getApplicationsSheet_() {
  const spreadsheet = getSpreadsheet_();
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function getSpreadsheet_() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID") || SPREADSHEET_ID;

  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }

  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  if (!activeSpreadsheet) {
    throw new Error("Spreadsheet is not configured. Set Script property SPREADSHEET_ID to your Google Sheet ID, then redeploy the Web App.");
  }

  return activeSpreadsheet;
}

function getUploadFolder_() {
  const folders = DriveApp.getFoldersByName(UPLOAD_FOLDER_NAME);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(UPLOAD_FOLDER_NAME);
}

function setup() {
  getApplicationsSheet_();
  getUploadFolder_();
}

function ensureHeaders_(sheet) {
  const hasRows = sheet.getLastRow() > 0;

  if (hasRows) {
    const existingHeaders = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    const headersMatch = HEADERS.every((header, index) => existingHeaders[index] === header);
    if (headersMatch) return;

    sheet.insertRowBefore(1);
  }

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
}

function toSheetText_(value) {
  if (value === undefined || value === null) return "";

  const text = String(value);

  if (text === "") return "";

  return "'" + text;
}

function uploadApplicationFile_(fileData, label) {
  try {
    if (!fileData || typeof fileData !== "object" || !fileData.data) return "Not uploaded";

    const folder = getUploadFolder_();
    const submittedAt = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = sanitizeFileName_(submittedAt + "-" + label + "-" + (fileData.name || "upload"));
    const mimeType = fileData.type || "application/octet-stream";
    const base64Data = String(fileData.data).replace(/^data:[^;]+;base64,/, "");
    const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), mimeType, fileName);
    const file = folder.createFile(blob);

    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return file.getUrl();
  } catch (error) {
    return "Upload failed: " + String(error);
  }
}

function sanitizeFileName_(fileName) {
  return String(fileName).replace(/[\\/:*?"<>|]/g, "-").slice(0, 180);
}

function setLinkedInLink_(sheet, value) {
  if (!value) return;

  const row = sheet.getLastRow();
  const column = HEADERS.indexOf("linkedin") + 1;
  const url = normalizeLinkedInUrl_(String(value));
  const richText = SpreadsheetApp.newRichTextValue()
    .setText(url)
    .setLinkUrl(url)
    .build();

  sheet.getRange(row, column).setRichTextValue(richText);
}

function setFileLink_(sheet, header, value) {
  if (!value || value === "Not uploaded" || !/^https?:\/\//i.test(String(value))) return;

  const row = sheet.getLastRow();
  const column = HEADERS.indexOf(header) + 1;
  const richText = SpreadsheetApp.newRichTextValue()
    .setText(String(value))
    .setLinkUrl(String(value))
    .build();

  sheet.getRange(row, column).setRichTextValue(richText);
}

function normalizeLinkedInUrl_(value) {
  if (/^https?:\/\//i.test(value)) return value;
  return "https://linkedin.com/in/" + value.replace(/^\/+/, "");
}

function doGet() {
  return json_({ ok: true, message: "Google Sheets endpoint is active" });
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
