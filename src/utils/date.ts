/** Local calendar day as YYYY-MM-DD (used as the "day" key in Firestore). */
export function toDayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, amount: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

/** 0 → "0m", 540 → "9m", 19800 → "5.5h". */
export function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 3600) {
    return `${Math.round(totalSeconds / 60)}m`;
  }
  const hours = Math.round((totalSeconds / 3600) * 10) / 10;
  return `${hours}h`;
}
