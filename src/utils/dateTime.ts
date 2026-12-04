// Dates travel through the app as "YYYY-MM-DD" text and times as 24-hour
// "HH:mm" text. These helpers convert between that and what the user sees.

export const pad2 = (value: number) => String(value).padStart(2, '0');

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Reads "YYYY-MM-DD" as a day in the device's own time zone. */
export function fromIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** "2026-12-05" -> "Dec 5, 2026", or "Sat, Dec 5, 2026" with the weekday. */
export function formatDate(isoDate: string, options: { weekday?: boolean } = {}): string {
  return fromIsoDate(isoDate).toLocaleDateString('en-US', {
    weekday: options.weekday ? 'short' : undefined,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "14:30" -> "2:30 PM". */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours < 12 ? 'AM' : 'PM';
  return `${hours % 12 === 0 ? 12 : hours % 12}:${pad2(minutes)} ${period}`;
}

/** Hours and minutes -> "HH:mm". */
export function toTimeText(hours: number, minutes: number): string {
  return `${pad2(hours)}:${pad2(minutes)}`;
}
