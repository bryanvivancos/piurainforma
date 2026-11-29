import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Piura Informa · Noticias sobre lluvias y emergencias en Piura",
    template: "%s · Piura Informa",
  },
  description:
    "Titulares de medios locales sobre lluvias, inundaciones y emergencias en la región Piura, con enlace a la publicación original.",
  applicationName: "Piura Informa",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1514" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:shadow"
        >
          Saltar al contenido
        </a>

        <header className="border-t-4 border-t-brand border-b bg-card">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md text-lg font-bold tracking-tight text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Image
                src="/brand/piura-informa-logo.webp"
                alt=""
                width={40}
                height={40}
                priority
                className="size-9 shrink-0 sm:size-10"
              />
              Piura Informa
            </Link>
            <nav aria-label="Principal">
              <ul className="flex gap-4 text-sm font-medium">
                <li>
                  <Link href="/" className="text-primary underline-offset-4 hover:underline">
                    Noticias
                  </Link>
                </li>
                <li>
                  <Link href="/acerca" className="text-primary underline-offset-4 hover:underline">
                    Acerca y fuentes
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main id="contenido" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
          {children}
        </main>

        <footer className="border-t bg-muted/40">
          <div className="mx-auto max-w-3xl space-y-2 px-4 py-6 text-sm text-muted-foreground">
            <p>
              Piura Informa reúne titulares de medios locales y enlaza siempre a la publicación original. No verifica
              la veracidad de las noticias.
            </p>
            <p>
              En una emergencia, sigue las indicaciones de las autoridades:{" "}
              <a href="https://www.gob.pe/indeci" className="font-medium text-primary underline underline-offset-4" rel="noopener noreferrer">
                INDECI
              </a>
              ,{" "}
              <a href="https://www.senamhi.gob.pe/" className="font-medium text-primary underline underline-offset-4" rel="noopener noreferrer">
                SENAMHI
              </a>{" "}
              y el{" "}
              <a
                href="https://www.gob.pe/regionpiura"
                className="font-medium text-primary underline underline-offset-4"
                rel="noopener noreferrer"
              >
                Gobierno Regional de Piura (COER)
              </a>
              .
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
