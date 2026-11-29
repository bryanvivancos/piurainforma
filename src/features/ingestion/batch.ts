import { z } from "zod";
import { isSupportedDate } from "@/lib/iso-date";
import { resolveUbigeos } from "./ubigeo";

export const MAX_ARTICLES = 200;
const MAX_DESCRIPTION = 300;
const MAX_LIST_ITEMS = 50;
const MAX_CATEGORIES = 20;
const MAX_URL_LENGTH = 2048;
const MAX_SCORE = 10_000;
const MAX_LIST_ITEM_LENGTH = 100;
const TRACKING_PARAMS = /^(utm_.*|fbclid|gclid)$/i;
const LIMA_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" });

export type ActiveSource = { id: number; domain: string };

/** Row sent to the `ingest_articles` RPC. */
export type ArticleRow = {
  source_id: number;
  external_id: string | null;
  title: string;
  description: string | null;
  original_url: string;
  image_url: string | null;
  author: string | null;
  published_on: string | null;
  relevance_score: number;
  categories: string[];
  keywords: string[];
  locations: string[];
  ubigeos: string[];
};

export type Rejection = { index: number; reason: string };

export type BatchResult =
  | { ok: true; received: number; rows: ArticleRow[]; rejected: Rejection[] }
  | { ok: false; error: "invalid_envelope" | "too_many_articles" };

const optionalText = z.string().nullish();
const textList = z.array(z.string()).nullish().transform((v) => v ?? []);

const publishedSchema = z
  .union([
    z.literal(""),
    z.iso.date(),
    z.iso.datetime({ offset: true }),
  ])
  .nullish()
  .refine((value) => !value || isSupportedDate(toPublishedOn(value)!), "published is out of range");

/** FilteredIncident as emitted by the collector. Unknown fields are stripped. */
const incidentSchema = z.object({
  id: z.union([z.string(), z.number()]).nullish(),
  data: z.object({
    title: z.string().trim().min(1, "title is required"),
    postUrl: z.url({ protocol: /^https$/, error: "postUrl must be an https URL" }),
    image: optionalText,
    author: optionalText,
    leader: optionalText,
    published: publishedSchema,
  }),
  relevanceScore: z.number().int().min(0).max(MAX_SCORE).nullish(),
  matchedCategories: textList,
  matchedKeywords: textList,
  locations: textList,
});

type Incident = z.infer<typeof incidentSchema>;

const envelopeSchema = z.union([
  z.object({ articles: z.array(z.unknown()) }),
  z.array(z.unknown()),
]);

export function processBatch(body: unknown, sources: readonly ActiveSource[]): BatchResult {
  const envelope = envelopeSchema.safeParse(body);
  if (!envelope.success) return { ok: false, error: "invalid_envelope" };
  const items = Array.isArray(envelope.data) ? envelope.data : envelope.data.articles;
  if (items.length > MAX_ARTICLES) return { ok: false, error: "too_many_articles" };

  const rejected: Rejection[] = [];
  const byUrl = new Map<string, ArticleRow>();

  items.forEach((item, index) => {
    const parsed = incidentSchema.safeParse(item);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      rejected.push({ index, reason: `${issue.path.join(".") || "article"}: ${issue.message}` });
      return;
    }
    const row = toRow(parsed.data, sources);
    if (typeof row === "string") {
      rejected.push({ index, reason: row });
      return;
    }
    const key = `${row.source_id}|${row.original_url}`;
    const current = byUrl.get(key);
    if (!current || completeness(row) > completeness(current)) byUrl.set(key, row);
  });

  return { ok: true, received: items.length, rows: [...byUrl.values()], rejected };
}

/** Returns the row, or the rejection reason. */
function toRow(incident: Incident, sources: readonly ActiveSource[]): ArticleRow | string {
  const url = new URL(incident.data.postUrl);
  const source = sources.find((s) => isSameSite(url.hostname, s.domain));
  if (!source) return "unknown_source";
  const originalUrl = canonicalUrl(url);
  if (originalUrl.length > MAX_URL_LENGTH) return "data.postUrl: URL is too long";

  const locations = cleanList(incident.locations);
  return {
    source_id: source.id,
    external_id: incident.id == null ? null : truncate(String(incident.id), 200),
    title: truncate(cleanText(incident.data.title)!, 500),
    description: truncate(cleanText(incident.data.leader), MAX_DESCRIPTION),
    original_url: originalUrl,
    image_url: allowedImage(incident.data.image, source.domain),
    author: truncate(cleanText(incident.data.author), 200),
    published_on: toPublishedOn(incident.data.published),
    relevance_score: incident.relevanceScore ?? 0,
    categories: cleanList(incident.matchedCategories, MAX_CATEGORIES),
    keywords: cleanList(incident.matchedKeywords),
    locations,
    ubigeos: resolveUbigeos(locations),
  };
}

function isSameSite(hostname: string, domain: string): boolean {
  const host = hostname.toLowerCase();
  return host === domain || host.endsWith(`.${domain}`);
}

function canonicalUrl(url: URL): string {
  const params = [...url.searchParams].filter(([key]) => !TRACKING_PARAMS.test(key));
  const search = params.length ? `?${new URLSearchParams(params)}` : "";
  const path = url.pathname.replace(/\/+$/, "");
  return `https://${url.host.toLowerCase()}${path}${search}`;
}

function allowedImage(value: string | null | undefined, domain: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !isSameSite(url.hostname, domain)) return null;
    return url.href.length <= MAX_URL_LENGTH ? url.href : null;
  } catch {
    return null;
  }
}

/** UTC midnight means "date without time"; other timestamps use the Lima calendar date. */
function toPublishedOn(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (/T00:00:00(\.0+)?(Z|\+00:00)$/.test(value)) return date.toISOString().slice(0, 10);
  return LIMA_DATE.format(date);
}

function cleanText(value: string | null | undefined): string | null {
  const text = value?.replace(/\s+/g, " ").trim();
  return text ? text : null;
}

function truncate<T extends string | null>(value: T, max: number): T {
  if (value === null || value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…` as T;
}

function cleanList(values: string[], max = MAX_LIST_ITEMS): string[] {
  const seen = new Set<string>();
  for (const value of values) {
    const text = cleanText(value);
    if (text && text.length <= MAX_LIST_ITEM_LENGTH) seen.add(text);
  }
  return [...seen].slice(0, max);
}

function completeness(row: ArticleRow): number {
  return (
    [row.description, row.image_url, row.author, row.published_on].filter(Boolean).length +
    row.categories.length +
    row.keywords.length +
    row.locations.length
  );
}
