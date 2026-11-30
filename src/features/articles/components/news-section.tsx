import Link from "next/link";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { hasActiveFilters, parseFilters, type RawSearchParams } from "../filters";
import { getArticles } from "../queries";
import { ArticleCard } from "./article-card";
import { Pagination } from "./pagination";

export async function NewsSection({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);
  await connection();
  const now = new Date();
  const { items, total, outOfRange } = await getArticles(filters);
  const filtered = hasActiveFilters(filters);

  return (
    <section aria-labelledby="results-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-lg bg-surface-high/60 px-4 py-3">
        <h2 id="results-heading" className="text-lg font-semibold text-brand">
          {total === 1 ? "1 noticia" : `${total} noticias`}
          {filtered && " con los filtros seleccionados"}
        </h2>
        <p className="text-sm text-muted-foreground">Ordenadas por fecha de publicación</p>
      </div>

      {items.length === 0 ? (
        <EmptyState outOfRange={outOfRange} filtered={filtered} />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((article, index) => (
              <ArticleCard key={article.id} article={article} now={now} featured={index === 0 && filters.pagina === 1} />
            ))}
          </div>
          <Pagination filters={filters} total={total} />
        </>
      )}
    </section>
  );
}

function EmptyState({ outOfRange, filtered }: { outOfRange: boolean; filtered: boolean }) {
  return (
    <div className="space-y-2 rounded-xl border border-dashed p-6 text-sm">
      <p className="font-medium">
        {outOfRange
          ? "Esta página no existe."
          : filtered
            ? "No encontramos noticias con estos filtros."
            : "Todavía no hay noticias registradas."}
      </p>
      <p className="text-muted-foreground">
        Que no aparezcan noticias no significa que una zona esté libre de riesgos. Consulta siempre los canales
        oficiales.
      </p>
      {(outOfRange || filtered) && (
        <Link href="/" className="inline-block font-medium text-primary underline underline-offset-4">
          Ver todas las noticias
        </Link>
      )}
    </div>
  );
}

export function NewsFallback() {
  return (
    <div className="space-y-3" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando noticias…
      </p>
      <Skeleton className="h-12 w-full rounded-lg" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 rounded-lg bg-surface p-5">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}
