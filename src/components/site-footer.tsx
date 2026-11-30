import Link from "next/link";

const link = "font-medium text-primary underline underline-offset-4";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t bg-surface">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-12">
        <div className="space-y-1 border-b-2 border-b-brand pb-4">
          <p className="text-xl font-semibold text-brand">Piura Informa</p>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Reúne titulares de medios locales y enlaza siempre a la publicación original. No verifica la veracidad de
            las noticias.
          </p>
        </div>

        <div className="grid gap-6 text-sm sm:grid-cols-2">
          <div className="space-y-2 border-l pl-4">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Canales oficiales</p>
            <p>
              En una emergencia, sigue las indicaciones de las autoridades:{" "}
              <a href="https://www.gob.pe/indeci" className={link} rel="noopener noreferrer">
                INDECI
              </a>
              ,{" "}
              <a href="https://www.senamhi.gob.pe/" className={link} rel="noopener noreferrer">
                SENAMHI
              </a>{" "}
              y el{" "}
              <a href="https://www.gob.pe/regionpiura" className={link} rel="noopener noreferrer">
                Gobierno Regional de Piura (COER)
              </a>
              .
            </p>
          </div>
          <div className="space-y-2 border-l pl-4">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Sobre el proyecto</p>
            <p>
              <Link href="/acerca" className={link}>
                Cómo funciona y qué medios incluimos
              </Link>
              . Proyecto de código abierto.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
