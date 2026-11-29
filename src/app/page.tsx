import { Suspense } from "react";
import { FreshnessFallback, FreshnessStatus } from "@/features/articles/components/freshness-status";
import { NewsFallback, NewsSection } from "@/features/articles/components/news-section";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          Noticias sobre lluvias y emergencias en Piura
        </h1>
        <p className="text-muted-foreground">
          Titulares de medios locales, ordenados por fecha. Cada noticia enlaza a su fuente original.
        </p>
        <Suspense fallback={<FreshnessFallback />}>
          <FreshnessStatus />
        </Suspense>
      </div>

      <Suspense fallback={<NewsFallback />}>
        <NewsSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
