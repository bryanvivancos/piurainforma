import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CATEGORIES } from "@/features/articles/categories";
import { getSources } from "@/features/articles/queries";

export const metadata: Metadata = {
  title: "Acerca y fuentes",
  description: "Cómo funciona Piura Informa, de dónde provienen las noticias y qué no hace la plataforma.",
};

const OFFICIAL_CHANNELS = [
  { name: "INDECI", detail: "Instituto Nacional de Defensa Civil", href: "https://www.gob.pe/indeci" },
  {
    name: "SENAMHI",
    detail: "Servicio Nacional de Meteorología e Hidrología: avisos y pronósticos",
    href: "https://www.senamhi.gob.pe/",
  },
  {
    name: "COER Piura",
    detail: "Centro de Operaciones de Emergencia Regional, a través del Gobierno Regional de Piura",
    href: "https://www.gob.pe/regionpiura",
  },
];

const link = "font-medium text-primary underline underline-offset-4";

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 leading-relaxed">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Acerca de Piura Informa</h1>
        <p className="text-muted-foreground">
          Piura Informa reúne en un solo lugar las noticias de medios locales sobre lluvias, inundaciones y otras
          emergencias en la región Piura.
        </p>
      </header>

      <section aria-labelledby="importante" className="rounded-md border border-warning-border bg-warning p-4 text-warning-foreground">
        <h2 id="importante" className="mb-2 font-semibold">
          Importante
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Piura Informa es un agregador de noticias, no un verificador automático de su veracidad.</li>
          <li>Ninguna noticia se presenta como verificada por el solo hecho de provenir de un medio reconocido.</li>
          <li>Que no haya noticias sobre una zona no significa que esa zona sea segura.</li>
          <li>Ante una emergencia, sigue siempre las indicaciones de las autoridades.</li>
        </ul>
      </section>

      <section aria-labelledby="como-funciona" className="space-y-3">
        <h2 id="como-funciona" className="text-xl font-semibold">
          Cómo funciona
        </h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Un recopilador automático revisa los medios de la lista cada 20 minutos aproximadamente.</li>
          <li>
            Selecciona las noticias por su relevancia temática, mediante palabras clave. Esa relevancia indica cuánto
            se relaciona una noticia con los temas de la plataforma, <strong>no la gravedad</strong> de lo que
            informa.
          </li>
          <li>
            Publicamos el titular y la atribución al medio, con un enlace a la nota original. El extracto solo se
            muestra cuando el medio autoriza su reproducción.
          </li>
        </ol>
        <p>Temas que se siguen: {Object.values(CATEGORIES).join(", ")}.</p>
      </section>

      <section aria-labelledby="fechas" className="space-y-3">
        <h2 id="fechas" className="text-xl font-semibold">
          Fechas
        </h2>
        <p>
          La fecha que se muestra es la de publicación informada por el medio, calculada en hora de Perú. Si el medio
          no la informa, se indica «Fecha de publicación no disponible» y, por separado, la fecha en que la
          plataforma registró la noticia. La fecha de registro nunca se presenta como fecha de publicación.
        </p>
        <p>
          En la portada se distingue la <strong>última recopilación exitosa</strong> (cuándo se revisaron los medios
          por última vez) de la <strong>noticia más reciente</strong>. Si la última recopilación tiene más de una
          hora, se muestra un aviso.
        </p>
      </section>

      <section aria-labelledby="fuentes" className="space-y-3">
        <h2 id="fuentes" className="text-xl font-semibold">
          Medios incluidos
        </h2>
        <Suspense fallback={<p className="text-muted-foreground">Cargando medios…</p>}>
          <SourceList />
        </Suspense>
        <p>
          El contenido pertenece a cada medio. Solo mostramos el titular y la atribución, nunca el cuerpo de la
          noticia. El extracto y las imágenes se muestran únicamente cuando el medio autoriza su reutilización.
        </p>
      </section>

      <section aria-labelledby="privacidad" className="space-y-3">
        <h2 id="privacidad" className="text-xl font-semibold">
          Privacidad
        </h2>
        <p>
          Medimos las visitas con Vercel Web Analytics, una herramienta de estadísticas agregadas que no usa cookies
          ni identifica a las personas. Solo registra qué páginas se visitan: no enviamos lo que escribes en el
          buscador ni los filtros que aplicas.
        </p>
      </section>

      <section aria-labelledby="oficiales" className="space-y-3">
        <h2 id="oficiales" className="text-xl font-semibold">
          Canales oficiales
        </h2>
        <ul className="space-y-2">
          {OFFICIAL_CHANNELS.map((channel) => (
            <li key={channel.name}>
              <a href={channel.href} className={link} rel="noopener noreferrer">
                {channel.name}
              </a>
              <span className="text-muted-foreground"> · {channel.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

async function SourceList() {
  // Resolved per request (cached): the build must not depend on the database.
  await connection();
  const sources = await getSources();
  return (
    <ul className="list-disc space-y-1 pl-5">
      {sources.map((source) => (
        <li key={source.websiteUrl}>
          <a href={source.websiteUrl} className={link} rel="noopener noreferrer">
            {source.name}
          </a>
        </li>
      ))}
    </ul>
  );
}
