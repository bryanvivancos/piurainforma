import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSIGNABLE_DISTRICTS, PROVINCES } from "@/features/ingestion/ubigeo";
import { CATEGORIES } from "../categories";
import type { Filters } from "../filters";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";
const labelClass = "text-sm font-medium";

export function SearchForm({ filters }: { filters: Filters }) {
  const advancedActive = Boolean(filters.categoria || filters.zona || filters.desde || filters.hasta);

  return (
    <form action="/" method="get" role="search" aria-label="Buscar noticias" className="space-y-3">
      <div className="flex gap-2">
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
          className="h-9 flex-1"
        />
        <Button type="submit" className="h-9 px-4">
          Buscar
        </Button>
      </div>

      <details open={advancedActive} className="group rounded-md border px-3 py-2">
        <summary className="cursor-pointer text-sm font-medium select-none">
          Filtros {advancedActive && <span className="text-muted-foreground">(activos)</span>}
        </summary>

        <div className="mt-3 grid gap-3 pb-1 sm:grid-cols-2">
          <div className="space-y-1">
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

          <div className="space-y-1">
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

          <div className="space-y-1">
            <label htmlFor="desde" className={labelClass}>
              Publicada desde
            </label>
            <Input id="desde" name="desde" type="date" defaultValue={filters.desde} aria-describedby="date-help" />
          </div>

          <div className="space-y-1">
            <label htmlFor="hasta" className={labelClass}>
              Publicada hasta
            </label>
            <Input id="hasta" name="hasta" type="date" defaultValue={filters.hasta} aria-describedby="date-help" />
          </div>

          <p id="date-help" className="text-xs text-muted-foreground sm:col-span-2">
            Las fechas filtran por fecha de publicación: las noticias sin fecha no aparecen cuando usas este filtro.
          </p>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" variant="secondary">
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
  );
}
