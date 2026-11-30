import { Phone } from "lucide-react";
import { EMERGENCY_LINES, telHref } from "../lines";

// Planned: the hydrological monitoring panel (SENAMHI/ANA) goes above this section, once official sources are integrated.
export function EmergencyLines() {
  return (
    <section
      id="emergencias"
      aria-labelledby="emergencias-heading"
      className="scroll-mt-4 rounded-xl bg-brand p-5 text-brand-foreground"
    >
      <div className="mb-1 flex items-center gap-2">
        <Phone className="size-5" aria-hidden="true" />
        <h2 id="emergencias-heading" className="text-xl font-semibold">
          Líneas de emergencia
        </h2>
      </div>
      <p className="mb-4 text-sm opacity-90">
        Ante una emergencia, llama directamente. Piura Informa no atiende emergencias.
      </p>

      <ul className="space-y-2">
        {EMERGENCY_LINES.map(({ number, name }) => (
          <li key={number}>
            <a
              href={telHref(number)}
              aria-label={`Llamar al ${number}: ${name}`}
              className="flex min-h-14 items-center gap-4 rounded-lg bg-white/10 px-4 py-2 transition-colors hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none"
            >
              <span className="w-12 text-2xl font-bold tabular-nums">{number}</span>
              <span className="flex-1 text-sm leading-tight font-medium">{name}</span>
              <span className="rounded-md border border-white/60 px-2.5 py-1 text-xs font-bold tracking-wider uppercase">
                Llamar
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
