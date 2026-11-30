"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Noticias" },
  { href: "/acerca", label: "Acerca y fuentes" },
] as const;

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal" className="border-y-2 border-y-brand/90">
      <ul className="flex items-center justify-center gap-6 py-2 text-xs font-bold tracking-widest uppercase sm:gap-10">
        {LINKS.map(({ href, label }) => {
          const current = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={
                  current
                    ? "border-b-2 border-brand py-1 text-brand"
                    : "border-b-2 border-transparent py-1 text-muted-foreground transition-colors hover:text-brand"
                }
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
