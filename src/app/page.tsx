import { Suspense } from "react";
import { FreshnessFallback, FreshnessStatus } from "@/features/articles/components/freshness-status";
import { NewsFallback, NewsSection } from "@/features/articles/components/news-section";
import { SearchFallback, SearchSection } from "@/features/articles/components/search-section";
import { SourcesFallback, SourcesPanel } from "@/features/articles/components/sources-panel";
import { EmergencyLines } from "@/features/emergency/components/emergency-lines";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-xl bg-surface p-5 md:p-6 lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-center">
        <div className="space-y-2">
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance text-brand sm:text-4xl">
            Noticias sobre lluvias y emergencias en Piura
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Titulares de medios locales, ordenados por fecha. Cada noticia enlaza a su fuente original.
          </p>
        </div>
        <Suspense fallback={<FreshnessFallback />}>
          <FreshnessStatus />
        </Suspense>
      </section>

      <Suspense fallback={<SearchFallback />}>
        <SearchSection searchParams={searchParams} />
      </Suspense>

      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <Suspense fallback={<NewsFallback />}>
            <NewsSection searchParams={searchParams} />
          </Suspense>
        </div>

        <aside aria-label="Información complementaria" className="space-y-6 lg:col-span-4">
          <EmergencyLines />
          <Suspense fallback={<SourcesFallback />}>
            <SourcesPanel />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}
