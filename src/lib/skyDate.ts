import { config } from "../experience.config";

const escapeText = (text: string) => text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
const utc = (date: string | Date) => new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

// Fold at 75 UTF-8 octets without splitting Spanish characters (RFC 5545).
function fold(line: string): string {
  const encoder = new TextEncoder();
  let result = "", length = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) { result += "\r\n "; length = 1; }
    result += char; length += bytes;
  }
  return result;
}

export function createSkyDateCalendar(now = new Date()): string {
  const date = config.skyDate;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LUNADIANA//Una cita con el cielo//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", "UID:luna-diana-20261223@lunadiana", `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(date.startsAt)}`, `DTEND:${utc(date.endsAt)}`,
    `SUMMARY:${escapeText(date.title)}`, `LOCATION:${escapeText(date.location)}`,
    `DESCRIPTION:${escapeText([...date.paragraphs, date.closing].join("\n\n"))}`,
    "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY",
    `TRIGGER:-PT${date.reminderMinutes}M`, "DESCRIPTION:Un ratito para mirar la Luna, si el día te lo permite.",
    "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
