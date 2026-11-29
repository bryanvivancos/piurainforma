/** Dates outside this range are treated as invalid (Postgres rejects year 0000, for example). */
const MIN_DATE = "1900-01-01";
const MAX_DATE = "2100-12-31";

export function isSupportedDate(isoDate: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(isoDate) && isoDate >= MIN_DATE && isoDate <= MAX_DATE;
}
