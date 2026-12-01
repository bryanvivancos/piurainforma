import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSIGNABLE_DISTRICTS, PROVINCES } from "@/features/ingestion/ubigeo";
import { CATEGORIES } from "../categories";
import type { Filters } from "../filters";
import { buildQuickFilters } from "../quick-filters";

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const labelClass = "text-xs font-bold tracking-wider text-muted-foreground uppercase";
const pillClass =
  "inline-flex min-h-8 items-center rounded-full px-3 py-1 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

export function SearchForm({ filters, today }: { filters: Filters; today: string }) {
  const advancedActive = Boolean(filters.categoria || filters.zona || filters.desde || filters.hasta);
  const quickFilters = buildQuickFilters(filters, today);

  return (
    <section aria-label="Búsqueda y filtros" className="rounded-xl bg-surface">
      <form action="/" method="get" role="search" aria-label="Buscar noticias" className="space-y-3 p-4 sm:p-5">
        <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-brand uppercase">
          <Search className="size-4" aria-hidden="true" />
          Filtrado y consulta
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="q" className="sr-only">
            Palabras clave
          </label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={100}
            placeholder="Buscar: huaico, Catacaos, río Piura…"
            className="h-10 flex-1 bg-background"
          />
          <Button type="submit" className="h-10 px-6 text-xs font-bold tracking-wider uppercase">
            Buscar
          </Button>
        </div>

        <details open={advancedActive} className="group">
          <summary className="cursor-pointer py-1 text-sm font-medium select-none">
            Ajustes de búsqueda {advancedActive && <span className="text-muted-foreground">(activos)</span>}
          </summary>

          <div className="mt-3 grid gap-4 pb-1 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="categoria" className={labelClass}>
                Tema
              </label>
              <select id="categoria" name="categoria" defaultValue={filters.categoria ?? ""} className={selectClass}>
                <option value="">Todos los temas</option>
                {Object.entries(CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="zona" className={labelClass}>
                Provincia o distrito
              </label>
              <select id="zona" name="zona" defaultValue={filters.zona ?? ""} className={selectClass}>
                <option value="">Toda la región</option>
                {PROVINCES.map((province) => (
                  <optgroup key={province.code} label={`Provincia de ${province.name}`}>
                    <option value={province.code}>Toda la provincia de {province.name}</option>
                    {ASSIGNABLE_DISTRICTS.filter((d) => d.code.startsWith(province.code)).map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="desde" className={labelClass}>
                Publicada desde
              </label>
              <Input
                id="desde"
                name="desde"
                type="date"
                defaultValue={filters.desde}
                aria-describedby="date-help"
                className="h-10 bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hasta" className={labelClass}>
                Publicada hasta
              </label>
              <Input
                id="hasta"
                name="hasta"
                type="date"
                defaultValue={filters.hasta}
                aria-describedby="date-help"
                className="h-10 bg-background"
              />
            </div>

            <p id="date-help" className="text-sm text-muted-foreground italic sm:col-span-2 lg:col-span-3">
              Las fechas filtran por fecha de publicación: las noticias sin fecha no aparecen cuando usas este filtro.
            </p>

            <div className="flex items-center gap-3 sm:justify-end">
              <Button type="submit" variant="secondary" className="text-xs font-bold tracking-wider uppercase">
                Aplicar filtros
              </Button>
              <Link
                href="/"
                className="inline-flex h-9 items-center rounded-md px-2.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Limpiar
              </Link>
            </div>
          </div>
        </details>
      </form>

      <nav aria-label="Filtros rápidos" className="flex flex-wrap items-center gap-2 rounded-b-xl bg-surface-high/60 px-4 py-3 sm:px-5">
        <span className="mr-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">Filtros rápidos:</span>
        {quickFilters.map((quick) => (
          <Link
            key={quick.label}
            href={quick.href}
            // Every pill is a distinct query string of the same dynamic page: skip viewport prefetching.
            prefetch={false}
            aria-current={quick.active ? "true" : undefined}
            className={
              quick.active
                ? `${pillClass} bg-brand text-brand-foreground`
                : `${pillClass} bg-background text-foreground hover:bg-accent`
            }
          >
            {quick.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
