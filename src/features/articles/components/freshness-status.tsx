import { CalendarDays, Newspaper, RefreshCw } from "lucide-react";
import { connection } from "next/server";
import { formatDate, formatDateTime, isCollectionDelayed, timeAgo } from "../dates";
import { getFreshness } from "../queries";

export async function FreshnessStatus() {
  await connection();
  const now = new Date();
  const { lastSuccessAt, latestNewsDate, totalArticles } = await getFreshness();
  const delayed = isCollectionDelayed(lastSuccessAt, now);

  return (
    <section aria-label="Estado de la información" className="space-y-3 rounded-lg bg-surface-high p-4 text-sm">
      <dl className="space-y-2">
        <div className="flex items-start gap-2">
          <RefreshCw className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="text-muted-foreground">Última recopilación exitosa:</dt>
            <dd className="font-semibold">
              {lastSuccessAt ? (
                <time dateTime={lastSuccessAt} title={formatDateTime(lastSuccessAt)}>
                  {timeAgo(lastSuccessAt, now)}
                </time>
              ) : (
                "sin registros"
              )}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="text-muted-foreground">Noticia más reciente:</dt>
            <dd className="font-semibold">
              {latestNewsDate ? <time dateTime={latestNewsDate}>{formatDate(latestNewsDate)}</time> : "sin noticias"}
            </dd>
          </div>
        </div>
      </dl>

      <p className="inline-flex items-center gap-1.5 rounded bg-brand px-2.5 py-1 text-xs font-bold tracking-wide text-brand-foreground uppercase">
        <Newspaper className="size-3.5" aria-hidden="true" />
        {totalArticles === 1 ? "1 noticia recopilada" : `${totalArticles} noticias recopiladas`}
      </p>

      {delayed && (
        <p role="status" className="rounded-md border border-warning-border bg-warning px-3 py-2 text-warning-foreground">
          <strong>La recopilación podría estar retrasada.</strong> Es posible que las noticias más recientes aún no
          aparezcan aquí. Consulta también los canales oficiales.
        </p>
      )}
    </section>
  );
}

export function FreshnessFallback() {
  return (
    <p className="rounded-lg bg-surface-high p-4 text-sm text-muted-foreground">
      Comprobando el estado de la recopilación…
    </p>
  );
}
