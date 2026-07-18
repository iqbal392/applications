const MEMBER_SHEET_NAME = "Member Application";
const PARTNER_SHEET_NAME = "Partner Application";
const APPLICATION_UPLOAD_ROOT_FOLDER_NAME = "Application";
const MEMBER_UPLOAD_FOLDER_NAME = APPLICATION_UPLOAD_ROOT_FOLDER_NAME + " / Member";
const PARTNER_UPLOAD_FOLDER_NAME = APPLICATION_UPLOAD_ROOT_FOLDER_NAME + " / Partner";

const MEMBER_HEADERS = [
  "submitted_at",
  "unique_id",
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

const PARTNER_HEADERS = [
  "submitted_at",
  "unique_id",
  "contact_full_name",
  "contact_email",
  "contact_whatsapp",
  "contact_whatsapp_country",
  "contact_whatsapp_dial_code",
  "organization_name",
  "year_founded",
  "headquarters_location",
  "organization_email",
  "organization_telephone",
  "organization_telephone_country",
  "organization_telephone_dial_code",
  "industry_field",
  "website_url",
  "linkedin_profile",
  "organization_logo",
  "business_category",
  "benefits",
  "benefit_values",
  "agreed_terms",
  "agreed_privacy",
];

function doPost(e) {
  try {
    const data = parsePayload_(e);
    if (isPartnerApplication_(data)) return handlePartnerApplication_(data);
    return handleMemberApplication_(data);
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  }
}

function handleMemberApplication_(data) {
  const sheet = getSheet_(MEMBER_SHEET_NAME);
  const uniqueId = getUniqueId_(data, "member");
  const uploadFolderPath = getApplicationFolderPath_("Member", uniqueId);
  const rowData = {
    ...data,
    unique_id: uniqueId,
    resume: uploadApplicationFile_(data.resume, "resume", uploadFolderPath),
    headshot: uploadApplicationFile_(data.headshot, "headshot", uploadFolderPath),
  };

  ensureHeaders_(sheet, MEMBER_HEADERS);
  sheet.appendRow(MEMBER_HEADERS.map((header) => toSheetText_(rowData[header])));
  setLinkedInLink_(sheet, MEMBER_HEADERS, "linkedin", rowData.linkedin);
  setFileLink_(sheet, MEMBER_HEADERS, "resume", rowData.resume);
  setFileLink_(sheet, MEMBER_HEADERS, "headshot", rowData.headshot);

  return json_({ ok: true, type: "member" });
}

function handlePartnerApplication_(data) {
  const sheet = getSheet_(PARTNER_SHEET_NAME);
  const uniqueId = getUniqueId_(data, "partner");
  const uploadFolderPath = getApplicationFolderPath_("Partner", uniqueId);
  const rowData = {
    ...data,
    unique_id: uniqueId,
    organization_logo: uploadApplicationFile_(data.organization_logo, "organization-logo", uploadFolderPath),
  };

  ensureHeaders_(sheet, PARTNER_HEADERS);
  sheet.appendRow(PARTNER_HEADERS.map((header) => toSheetText_(rowData[header])));
  setLinkedInLink_(sheet, PARTNER_HEADERS, "linkedin_profile", rowData.linkedin_profile);
  setFileLink_(sheet, PARTNER_HEADERS, "organization_logo", rowData.organization_logo);

  return json_({ ok: true, type: "partner" });
}

function isPartnerApplication_(data) {
  return data.application_type === "partner" ||
    data.contact_full_name !== undefined ||
    data.business_category !== undefined ||
    data.organization_logo !== undefined;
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

function getSheet_(sheetName) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
}

function getUploadFolder_(folderPath) {
  const names = String(folderPath).split("/").map((name) => name.trim()).filter(Boolean);
  let folder = getOrCreateRootFolder_(names[0]);

  for (let index = 1; index < names.length; index += 1) {
    folder = getOrCreateChildFolder_(folder, names[index]);
  }

  return folder;
}

function getApplicationFolderPath_(applicationType, uniqueId) {
  return APPLICATION_UPLOAD_ROOT_FOLDER_NAME + " / " + applicationType + " / " + sanitizeFolderName_(uniqueId);
}

function getUniqueId_(data, applicationType) {
  if (data && data.unique_id && String(data.unique_id).trim() !== "") {
    return String(data.unique_id).trim();
  }

  const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  return applicationType + "-" + timestamp + "-" + Utilities.getUuid().slice(0, 8);
}

function getOrCreateRootFolder_(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}

function getOrCreateChildFolder_(parentFolder, folderName) {
  const folders = parentFolder.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : parentFolder.createFolder(folderName);
}

function setup() {
  getSheet_(MEMBER_SHEET_NAME);
  getSheet_(PARTNER_SHEET_NAME);
  getUploadFolder_(MEMBER_UPLOAD_FOLDER_NAME);
  getUploadFolder_(PARTNER_UPLOAD_FOLDER_NAME);
}

function ensureHeaders_(sheet, headers) {
  const hasRows = sheet.getLastRow() > 0;

  if (hasRows) {
    const existingHeaders = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    const headersMatch = headers.every((header, index) => existingHeaders[index] === header);
    if (headersMatch) return;

    sheet.insertRowBefore(1);
  }

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
}

function toSheetText_(value) {
  if (value === undefined || value === null) return "";

  const text = String(value);

  if (text === "") return "";

  return "'" + text;
}

function uploadApplicationFile_(fileData, label, folderName) {
  try {
    if (!fileData || typeof fileData !== "object" || !fileData.data) return "Not uploaded";

    const folder = getUploadFolder_(folderName);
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

function sanitizeFolderName_(folderName) {
  return String(folderName).replace(/[\\/:*?"<>|]/g, "-").slice(0, 180);
}

function setLinkedInLink_(sheet, headers, header, value) {
  if (!value) return;

  const row = sheet.getLastRow();
  const column = headers.indexOf(header) + 1;
  const url = normalizeLinkedInUrl_(String(value));
  const richText = SpreadsheetApp.newRichTextValue()
    .setText(url)
    .setLinkUrl(url)
    .build();

  sheet.getRange(row, column).setRichTextValue(richText);
}

function setFileLink_(sheet, headers, header, value) {
  if (!value || value === "Not uploaded" || !/^https?:\/\//i.test(String(value))) return;

  const row = sheet.getLastRow();
  const column = headers.indexOf(header) + 1;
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
  return json_({ ok: true, message: "Google Sheets endpoint is active for member and partner applications" });
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
