import Link from "next/link";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { hasActiveFilters, PAGE_SIZE, parseFilters, type RawSearchParams } from "../filters";
import { getArticles } from "../queries";
import { ArticleCard } from "./article-card";
import { Pagination } from "./pagination";
import { SearchForm } from "./search-form";

export async function NewsSection({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);
  await connection();
  const now = new Date();
  const { items, total, outOfRange } = await getArticles(filters);
  const filtered = hasActiveFilters(filters);

  return (
    <div className="space-y-4">
      <SearchForm filters={filters} />

      <section aria-labelledby="results-heading">
        <h2 id="results-heading" className="text-sm text-muted-foreground">
          {total === 1 ? "1 noticia" : `${total} noticias`}
          {filtered && " con los filtros seleccionados"}
        </h2>

        {items.length === 0 ? (
          <EmptyState outOfRange={outOfRange} filtered={filtered} />
        ) : (
          <>
            <div>
              {items.map((article) => (
                <ArticleCard key={article.id} article={article} now={now} />
              ))}
            </div>
            <Pagination filters={filters} totalPages={Math.ceil(total / PAGE_SIZE)} />
          </>
        )}
      </section>
    </div>
  );
}

function EmptyState({ outOfRange, filtered }: { outOfRange: boolean; filtered: boolean }) {
  return (
    <div className="mt-4 space-y-2 rounded-md border border-dashed p-6 text-sm">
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
    <div className="space-y-4" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando noticias…
      </p>
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-11 w-full" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 border-b py-5">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}
