import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { filtersToSearch, PAGE_SIZE, type Filters } from "../filters";

export function Pagination({ filters, total }: { filters: Filters; total: number }) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  if (totalPages <= 1) return null;
  const page = filters.pagina;
  const link = buttonVariants({ variant: "outline" });
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col items-center justify-between gap-3 rounded-xl bg-surface p-4 sm:flex-row"
    >
      <p className="text-sm text-muted-foreground">
        Mostrando{" "}
        <strong className="text-foreground">
          {first}–{last}
        </strong>{" "}
        de <strong className="text-foreground">{total}</strong> · Página {page} de {totalPages}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 && (
          <Link href={`/${filtersToSearch(filters, { pagina: page - 1 })}`} className={link} rel="prev">
            ← Anterior
          </Link>
        )}
        {page < totalPages && (
          <Link href={`/${filtersToSearch(filters, { pagina: page + 1 })}`} className={link} rel="next">
            Siguiente →
          </Link>
        )}
      </div>
    </nav>
  );
}
