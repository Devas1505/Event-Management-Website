// ============================================================
//  utils.js — Shared helper functions for EventSphere
// ============================================================

/**
 * Format a date string to Indian locale (e.g. "14 Aug 2026")
 */
export function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

/**
 * Return the current date-time as a readable string (e.g. "01/07/2026 14:35")
 */
/**
 * Escape a single field for CSV (wraps in quotes, escapes inner quotes)
 */
function toCSVField(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

/**
 * Build one CSV row from an array of field values
 */
function toCSVRow(fields) {
  return fields.map(toCSVField).join(",");
}

/**
 * Convert an array of user objects to a CSV string and trigger a download
 * @param {Array}  rows      - Array of user objects
 * @param {string} filename  - Name of the downloaded file
 */
export function downloadCSV(rows, filename) {
  const headers = ["ID", "Name", "Email", "Phone", "Notification Channels", "Event Preferences", "Registered At"];

  const csvContent = [
    toCSVRow(headers),
    ...rows.map(u =>
      toCSVRow([
        u.id,
        u.name,
        u.email,
        u.phone,
        (u.notification_channels || []).join(" | "),
        (u.preferences || []).join(" | "),
        u.registeredAt || u.created_at,
      ])
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement("a"), {
    href: url,
    download: filename,
  });

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
