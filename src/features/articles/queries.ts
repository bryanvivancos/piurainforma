import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createReadClient } from "@/lib/supabase/clients";
import { ARTICLES_CACHE_TAG } from "./cache";
import { PAGE_SIZE, type Filters } from "./filters";

export type ArticleItem = {
  id: number;
  title: string;
  /** Only set when the source authorized excerpts. */
  description: string | null;
  url: string;
  /** Only set when the source allows image reuse (D5). */
  imageUrl: string | null;
  publishedOn: string | null;
  firstSeenAt: string;
  categories: string[];
  sourceName: string;
};

export type ArticlePage = { items: ArticleItem[]; total: number; outOfRange: boolean };

/** PostgREST error when the requested range starts after the last row. */
const RANGE_NOT_SATISFIABLE = "PGRST103";

export async function getArticles(filters: Filters): Promise<ArticlePage> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_CACHE_TAG);

  const from = (filters.pagina - 1) * PAGE_SIZE;
  let query = createReadClient()
    .from("articles")
    .select(
      "id, title, description, original_url, image_url, published_on, first_seen_at, categories, sources!inner(name, allow_images, allow_excerpts)",
      { count: "exact" },
    );

  if (filters.q) {
    query = query.textSearch("search_vector", filters.q, { config: "spanish_unaccent", type: "websearch" });
  }
  if (filters.categoria) query = query.contains("categories", [filters.categoria]);
  if (filters.zona) query = query.contains("ubigeos", [filters.zona]);
  if (filters.desde) query = query.gte("published_on", filters.desde);
  if (filters.hasta) query = query.lte("published_on", filters.hasta);

  const { data, count, error } = await query
    .order("sort_date", { ascending: false })
    .order("first_seen_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (error?.code === RANGE_NOT_SATISFIABLE) return { items: [], total: 0, outOfRange: true };
  if (error) throw new Error(`Failed to load articles: ${error.message}`);

  return {
    total: count ?? 0,
    outOfRange: false,
    items: data.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.sources.allow_excerpts ? row.description : null,
      url: row.original_url,
      imageUrl: row.sources.allow_images ? row.image_url : null,
      publishedOn: row.published_on,
      firstSeenAt: row.first_seen_at,
      categories: row.categories,
      sourceName: row.sources.name,
    })),
  };
}

export type Freshness = { lastSuccessAt: string | null; latestNewsDate: string | null; totalArticles: number };

export async function getFreshness(): Promise<Freshness> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_CACHE_TAG);

  const supabase = createReadClient();
  const [run, latest, total] = await Promise.all([
    supabase
      .from("ingestion_runs")
      .select("received_at")
      .neq("status", "failed")
      .order("received_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("articles")
      .select("sort_date")
      .order("sort_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("articles").select("id", { count: "exact", head: true }),
  ]);
  if (run.error) throw new Error(`Failed to load collection status: ${run.error.message}`);
  if (latest.error) throw new Error(`Failed to load latest article: ${latest.error.message}`);
  if (total.error) throw new Error(`Failed to count articles: ${total.error.message}`);

  return {
    lastSuccessAt: run.data?.received_at ?? null,
    latestNewsDate: latest.data?.sort_date ?? null,
    totalArticles: total.count ?? 0,
  };
}

export type SourceCount = { name: string; websiteUrl: string; articles: number };

/** Active sources with the real number of stored articles per source. */
export async function getSourceCounts(): Promise<SourceCount[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_CACHE_TAG);

  const supabase = createReadClient();
  const { data: sources, error } = await supabase
    .from("sources")
    .select("id, name, website_url")
    .eq("is_active", true)
    .order("name");
  if (error) throw new Error(`Failed to load sources: ${error.message}`);

  return Promise.all(
    sources.map(async (source) => {
      const { count, error: countError } = await supabase
        .from("articles")
        .select("id", { count: "exact", head: true })
        .eq("source_id", source.id);
      if (countError) throw new Error(`Failed to count articles of ${source.name}: ${countError.message}`);
      return { name: source.name, websiteUrl: source.website_url, articles: count ?? 0 };
    }),
  );
}

export type Source = { name: string; websiteUrl: string };

export async function getSources(): Promise<Source[]> {
  "use cache";
  cacheLife("hours");

  const { data, error } = await createReadClient()
    .from("sources")
    .select("name, website_url")
    .eq("is_active", true)
    .order("name");
  if (error) throw new Error(`Failed to load sources: ${error.message}`);
  return data.map((s) => ({ name: s.name, websiteUrl: s.website_url }));
}
