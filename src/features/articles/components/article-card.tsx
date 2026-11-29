import { Badge } from "@/components/ui/badge";
import { categoryLabel } from "../categories";
import { ageLabel, formatDate, formatDateTime } from "../dates";
import type { ArticleItem } from "../queries";

export function ArticleCard({ article, now }: { article: ArticleItem; now: Date }) {
  const age = article.publishedOn ? ageLabel(article.publishedOn, now) : null;
  const labels = article.categories.map(categoryLabel).filter((l): l is string => Boolean(l));

  return (
    <article className="flex gap-4 border-b py-5 last:border-b-0">
      <div className="min-w-0 flex-1 space-y-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{article.sourceName}</span>
          <span aria-hidden="true">·</span>
          {article.publishedOn ? (
            <>
              <time dateTime={article.publishedOn}>{formatDate(article.publishedOn)}</time>
              {age && (
                <span
                  className={
                    age === "Hoy"
                      ? "rounded-sm bg-highlight px-1.5 text-xs font-semibold text-highlight-foreground"
                      : "rounded-sm bg-muted px-1.5 text-xs font-medium"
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
                Registrada el{" "}
                <time dateTime={article.firstSeenAt}>{formatDateTime(article.firstSeenAt)}</time>
              </span>
            </span>
          )}
        </p>

        <h2 className="text-lg leading-snug font-semibold text-pretty">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm underline-offset-4 hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {article.title}
            <span className="sr-only"> (abre el sitio de {article.sourceName} en una pestaña nueva)</span>
          </a>
        </h2>

        {article.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{article.description}</p>
        )}

        {labels.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Temas">
            {labels.map((label) => (
              <li key={label}>
                <Badge variant="outline">{label}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      {article.imageUrl && (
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
