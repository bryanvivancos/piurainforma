import { filtersToSearch, type Filters } from "./filters";

export type QuickFilter = { label: string; href: string; active: boolean };

// UBIGEO codes, validated by `parseFilters` against the same zone list as the search form.
const ZONES = [
  { label: "Piura", code: "2001" },
  { label: "Sullana", code: "2006" },
  { label: "Catacaos", code: "200105" },
] as const;

const link = (filters: Filters, overrides: Partial<Filters>) => `/${filtersToSearch(filters, { pagina: 1, ...overrides })}`;

/** Shortcuts that reuse the existing search params; they keep the other filters and reset the page. */
export function buildQuickFilters(filters: Filters, today: string): QuickFilter[] {
  const isToday = filters.desde === today && filters.hasta === today;

  return [
    { label: "Toda la región", href: link(filters, { zona: undefined }), active: !filters.zona },
    ...ZONES.map(({ label, code }) => ({
      label,
      // Pressing the active zone again clears it (back to "Toda la región").
      href: link(filters, { zona: filters.zona === code ? undefined : code }),
      active: filters.zona === code,
    })),
    {
      label: "Hoy",
      href: link(filters, isToday ? { desde: undefined, hasta: undefined } : { desde: today, hasta: today }),
      active: isToday,
    },
  ];
}
