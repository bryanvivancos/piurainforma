const TIME_ZONE = "America/Lima";
const DAY_MS = 86_400_000;
const DELAY_THRESHOLD_MS = 60 * 60 * 1000;

const limaDay = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const longDate = new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeZone: "UTC" });
const longDateTime = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "long",
  timeStyle: "short",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

const limaLongDate = new Intl.DateTimeFormat("es-PE", { dateStyle: "full", timeZone: TIME_ZONE });

const utcDay = (isoDate: string) => Date.parse(`${isoDate}T00:00:00Z`);

/** Current calendar day in Lima as YYYY-MM-DD. */
export function limaToday(now: Date): string {
  return limaDay.format(now);
}

/** "sábado, 28 de noviembre de 2026" in Lima time. */
export function formatLongDateLima(now: Date): string {
  return limaLongDate.format(now);
}

/** "28 de noviembre de 2026" for a YYYY-MM-DD value (no timezone shift). */
export function formatDate(isoDate: string): string {
  return longDate.format(utcDay(isoDate));
}

/** "28 de noviembre de 2026 a las 21:05" in Lima time. */
export function formatDateTime(timestamp: string): string {
  return longDateTime.format(new Date(timestamp));
}

/** Age of a publication date measured in Lima calendar days. */
export function ageLabel(isoDate: string, now: Date): string | null {
  const days = Math.round((utcDay(limaDay.format(now)) - utcDay(isoDate)) / DAY_MS);
  if (days < 0) return null;
  if (days === 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
}

export function timeAgo(timestamp: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - Date.parse(timestamp)) / 60_000);
  if (minutes < 1) return "hace menos de 1 minuto";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "hace 1 día" : `hace ${days} días`;
}

export function isCollectionDelayed(lastSuccess: string | null, now: Date): boolean {
  return !lastSuccess || now.getTime() - Date.parse(lastSuccess) > DELAY_THRESHOLD_MS;
}
