import { z } from "zod";
import { isSupportedDate } from "@/lib/iso-date";
import { ASSIGNABLE_DISTRICTS, PROVINCES } from "@/features/ingestion/ubigeo";
import { CATEGORY_KEYS, type Category } from "./categories";

export const PAGE_SIZE = 20;

const ZONE_CODES = new Set([...PROVINCES, ...ASSIGNABLE_DISTRICTS].map((z) => z.code));

export type Filters = {
  q: string;
  categoria?: Category;
  /** Province (4 digits) or district (6 digits) UBIGEO. */
  zona?: string;
  /** Inclusive range on published_on (YYYY-MM-DD). */
  desde?: string;
  hasta?: string;
  pagina: number;
};

export const DEFAULT_FILTERS: Filters = { q: "", pagina: 1 };

const first = (value: unknown) => (Array.isArray(value) ? value[0] : value);
const date = z.iso.date().refine(isSupportedDate).optional().catch(undefined);

const schema = z.object({
  q: z.string().trim().max(100).catch(""),
  categoria: z.enum(CATEGORY_KEYS).optional().catch(undefined),
  zona: z
    .string()
    .refine((code) => ZONE_CODES.has(code))
    .optional()
    .catch(undefined),
  desde: date,
  hasta: date,
  pagina: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: RawSearchParams): Filters {
  const raw = Object.fromEntries(
    ["q", "categoria", "zona", "desde", "hasta", "pagina"].map((key) => [key, first(params[key])]),
  );
  const parsed = schema.parse({ ...raw, q: raw.q ?? "", pagina: raw.pagina ?? 1 });
  const filters: Filters = { q: parsed.q, pagina: parsed.pagina };
  if (parsed.categoria) filters.categoria = parsed.categoria;
  if (parsed.zona) filters.zona = parsed.zona;

  let { desde, hasta } = parsed;
  if (desde && hasta && desde > hasta) [desde, hasta] = [hasta, desde];
  if (desde) filters.desde = desde;
  if (hasta) filters.hasta = hasta;
  return filters;
}

export function filtersToSearch(filters: Filters, overrides: Partial<Filters> = {}): string {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  for (const key of ["q", "categoria", "zona", "desde", "hasta"] as const) {
    const value = merged[key];
    if (value) params.set(key, value);
  }
  if (merged.pagina > 1) params.set("pagina", String(merged.pagina));
  const search = params.toString();
  return search ? `?${search}` : "";
}

export function hasActiveFilters(filters: Filters): boolean {
  return Boolean(filters.q || filters.categoria || filters.zona || filters.desde || filters.hasta);
}
