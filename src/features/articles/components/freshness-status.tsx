import { connection } from "next/server";
import { formatDate, formatDateTime, isCollectionDelayed, timeAgo } from "../dates";
import { getFreshness } from "../queries";

export async function FreshnessStatus() {
  await connection();
  const now = new Date();
  const { lastSuccessAt, latestNewsDate } = await getFreshness();
  const delayed = isCollectionDelayed(lastSuccessAt, now);

  return (
    <section aria-label="Estado de la información" className="space-y-2 text-sm">
      <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <div className="flex flex-wrap gap-x-1.5">
          <dt className="text-muted-foreground">Última recopilación exitosa:</dt>
          <dd className="font-medium">
            {lastSuccessAt ? (
              <time dateTime={lastSuccessAt} title={formatDateTime(lastSuccessAt)}>
                {timeAgo(lastSuccessAt, now)}
              </time>
            ) : (
              "sin registros"
            )}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-1.5">
          <dt className="text-muted-foreground">Noticia más reciente:</dt>
          <dd className="font-medium">
            {latestNewsDate ? <time dateTime={latestNewsDate}>{formatDate(latestNewsDate)}</time> : "sin noticias"}
          </dd>
        </div>
      </dl>
      {delayed && (
        <p
          role="status"
          className="rounded-md border border-warning-border bg-warning px-3 py-2 text-warning-foreground"
        >
          <strong>La recopilación podría estar retrasada.</strong> Es posible que las noticias más recientes aún no
          aparezcan aquí. Consulta también los canales oficiales.
        </p>
      )}
    </section>
  );
}

export function FreshnessFallback() {
  return <p className="h-5 text-sm text-muted-foreground">Comprobando el estado de la recopilación…</p>;
}
