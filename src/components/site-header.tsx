import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { MainNav } from "./main-nav";
import { PeruDate, PeruDateFallback } from "./peru-date";

export function SiteHeader() {
  return (
    <header className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        {/* Top bar. Planned: summarized weather information next to the date (SENAMHI, not yet integrated). */}
        <div className="flex items-center justify-between gap-3 border-b py-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          <p>
            <Suspense fallback={<PeruDateFallback />}>
              <PeruDate />
            </Suspense>
          </p>
          <Link
            href="/#emergencias"
            className="rounded-sm text-highlight underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Líneas de emergencia
          </Link>
        </div>

        <div className="py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Image
              src="/brand/piura-informa-logo.webp"
              alt=""
              width={48}
              height={48}
              priority
              className="size-10 shrink-0 sm:size-12"
            />
            <span className="flex flex-col">
              <span className="text-3xl leading-none font-bold tracking-tight text-brand sm:text-4xl">
                Piura Informa
              </span>
              {/* <span className="mt-1 text-sm text-muted-foreground italic">El pulso informativo de la región Piura</span> */}
            </span>
          </Link>
        </div>

        <MainNav />
      </div>
    </header>
  );
}
