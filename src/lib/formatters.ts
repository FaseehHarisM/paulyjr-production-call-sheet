const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Parses a YYYY-MM-DD string strictly as a local calendar date.
 * Returns null if the string is invalid or represents a nonexistent calendar date.
 */
export function parseLocalDate(dateStr: string): Date | null {
  const match = DATE_PATTERN.exec(dateStr.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function isValidDateString(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}

export function isValidTimeString(timeStr: string): boolean {
  return TIME_PATTERN.test(timeStr.trim());
}

/**
 * Formats a YYYY-MM-DD local date as "Monday, December 14, 2026".
 */
export function formatShootDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats a 24-hour HH:MM time string as 12-hour zero-padded "07:00 AM".
 */
export function formatTime12Hour(timeStr: string): string {
  const match = TIME_PATTERN.exec(timeStr.trim());
  if (!match) {
    return '';
  }

  const hours24 = Number(match[1]);
  const minutes = match[2];
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return `${String(hours12).padStart(2, '0')}:${minutes} ${period}`;
}

/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayLocalDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
