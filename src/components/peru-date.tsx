import { connection } from "next/server";
import { formatLongDateLima, limaToday } from "@/features/articles/dates";

/** Current date in Lima time. Resolved per request so the page shell stays static. */
export async function PeruDate() {
  await connection();
  const now = new Date();
  return <time dateTime={limaToday(now)}>{formatLongDateLima(now)}</time>;
}

export function PeruDateFallback() {
  return <span className="inline-block h-3 w-44 rounded-sm bg-muted align-middle" aria-hidden="true" />;
}
