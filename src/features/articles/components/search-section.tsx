import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { limaToday } from "../dates";
import { parseFilters, type RawSearchParams } from "../filters";
import { SearchForm } from "./search-form";

export async function SearchSection({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);
  await connection();
  return <SearchForm filters={filters} today={limaToday(new Date())} />;
}

export function SearchFallback() {
  return <Skeleton className="h-36 w-full rounded-xl" aria-hidden="true" />;
}
