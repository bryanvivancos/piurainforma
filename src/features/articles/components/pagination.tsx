import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { filtersToSearch, type Filters } from "../filters";

export function Pagination({ filters, totalPages }: { filters: Filters; totalPages: number }) {
  if (totalPages <= 1) return null;
  const page = filters.pagina;
  const link = buttonVariants({ variant: "outline" });

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-2 pt-4">
      {page > 1 ? (
        <Link href={`/${filtersToSearch(filters, { pagina: page - 1 })}`} className={link} rel="prev">
          ← Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={`/${filtersToSearch(filters, { pagina: page + 1 })}`} className={link} rel="next">
          Siguiente →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
