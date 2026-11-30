import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categoryLabel } from "../categories";
import { ageLabel, formatDate, formatDateTime } from "../dates";
import type { ArticleItem } from "../queries";

export function ArticleCard({
  article,
  now,
  featured = false,
}: {
  article: ArticleItem;
  now: Date;
  featured?: boolean;
}) {
  const age = article.publishedOn ? ageLabel(article.publishedOn, now) : null;
  const labels = article.categories.map(categoryLabel).filter((l): l is string => Boolean(l));

  return (
    <article
      className={
        featured
          ? "space-y-3 rounded-xl bg-surface p-5 md:p-7"
          : "flex gap-4 rounded-lg bg-surface p-4 transition-colors hover:bg-surface-high/70 sm:p-5"
      }
    >
      <div className="min-w-0 flex-1 space-y-2.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span className="text-xs font-bold tracking-wider text-brand uppercase">{article.sourceName}</span>
          <span aria-hidden="true">·</span>
          {article.publishedOn ? (
            <>
              <time dateTime={article.publishedOn}>{formatDate(article.publishedOn)}</time>
              {age && (
                <span
                  className={
                    age === "Hoy"
                      ? "rounded-sm bg-highlight px-1.5 text-xs font-bold tracking-wide text-highlight-foreground uppercase"
                      : "rounded-sm bg-surface-high px-1.5 text-xs font-medium"
                  }
                >
                  {age}
                </span>
              )}
            </>
          ) : (
            <span>
              Fecha de publicación no disponible
              <span className="block text-xs sm:inline sm:before:content-['_·_']">
                Registrada el <time dateTime={article.firstSeenAt}>{formatDateTime(article.firstSeenAt)}</time>
              </span>
            </span>
          )}
        </p>

        <h2
          className={
            featured
              ? "text-2xl leading-tight font-bold text-pretty text-brand md:text-3xl"
              : "text-lg leading-snug font-semibold text-pretty sm:text-xl"
          }
        >
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm underline-offset-4 hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {article.title}
            <ExternalLink className="ml-1.5 inline size-4 align-baseline opacity-60" aria-hidden="true" />
            <span className="sr-only"> (abre el sitio de {article.sourceName} en una pestaña nueva)</span>
          </a>
        </h2>

        {featured && article.imageUrl && <FeaturedImage url={article.imageUrl} />}

        {article.description && (
          <p
            className={
              featured
                ? "line-clamp-4 text-lg leading-relaxed"
                : "line-clamp-3 text-sm leading-relaxed text-muted-foreground"
            }
          >
            {article.description}
          </p>
        )}

        {labels.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Temas">
            {labels.map((label) => (
              <li key={label}>
                <Badge variant="outline" className="bg-background">
                  {label}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!featured && article.imageUrl && (
        // Plain <img>: third-party images are shown as-is only when the source allows reuse (D5).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.imageUrl}
          alt=""
          width={112}
          height={80}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-20 w-28 shrink-0 rounded-md bg-muted object-cover"
        />
      )}
    </article>
  );
}

function FeaturedImage({ url }: { url: string }) {
  return (
    // Plain <img>: third-party images are shown as-is only when the source allows reuse (D5).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      width={800}
      height={360}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      className="h-56 w-full rounded-lg bg-muted object-cover md:h-72"
    />
  );
}
