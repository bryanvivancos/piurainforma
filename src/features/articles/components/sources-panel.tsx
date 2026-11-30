import { Newspaper } from "lucide-react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { getSourceCounts } from "../queries";

export async function SourcesPanel() {
  await connection();
  const sources = await getSourceCounts();
  if (sources.length === 0) return null;

  return (
    <section aria-labelledby="fuentes-heading" className="rounded-xl bg-surface p-5">
      <div className="mb-1 flex items-center gap-2 text-brand">
        <Newspaper className="size-5" aria-hidden="true" />
        <h2 id="fuentes-heading" className="text-xl font-semibold">
          Fuentes monitoreadas
        </h2>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Medios cuyos titulares recopilamos, con las noticias registradas de cada uno.</p>

      <ul className="space-y-2">
        {sources.map((source) => (
          <li
            key={source.websiteUrl}
            className="flex items-center justify-between gap-3 rounded-md bg-background px-3 py-2.5"
          >
            <a
              href={source.websiteUrl}
              rel="noopener noreferrer"
              className="rounded-sm text-sm font-semibold underline-offset-4 hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {source.name}
            </a>
            <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold whitespace-nowrap">
              {source.articles === 1 ? "1 noticia" : `${source.articles} noticias`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SourcesFallback() {
  return <Skeleton className="h-40 w-full rounded-xl" aria-hidden="true" />;
}
