# Piura Informa

Agregador público y gratuito de noticias sobre lluvias y emergencias en la región Piura (Perú). Reúne en un solo lugar los titulares de medios locales y enlaza siempre a la publicación original. Es una iniciativa comunitaria, sin fines comerciales.

**Producción:** https://piurainforma.vercel.app/

> Piura Informa es un agregador, no un verificador: no confirma la veracidad de las noticias. Que no haya noticias sobre una zona no significa que esa zona sea segura. Ante una emergencia, sigue las indicaciones de las autoridades.

## Funcionalidades

- Listado de noticias ordenado por fecha de publicación (en hora de Perú), con paginación.
- Búsqueda por palabras clave (sin distinguir tildes) y filtros por tema, provincia o distrito (UBIGEO) y rango de fechas.
- Indicadores de frescura: última recopilación exitosa y noticia más reciente, con aviso si la recopilación se retrasa.
- Atribución y enlace al medio original. Los extractos y las imágenes solo se muestran si el medio lo autoriza (`allow_excerpts` y `allow_images` por medio).
- Endpoint de ingesta protegido con token: `POST /api/ingestion/articles` ([contrato](docs/ingestion-contract.md)).
- Página `/acerca` con las fuentes, el funcionamiento y los canales oficiales.

## Stack y arquitectura

Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL), Zod y Vitest. Se despliega en Vercel.

```
recopilador externo ──POST + Bearer token──▶ /api/ingestion/articles ──▶ Supabase (Postgres)
                                                                              │
                                     navegador ◀── páginas renderizadas en el servidor
```

| Carpeta | Contenido |
|---|---|
| `src/app/` | Páginas, endpoint de ingesta y layout |
| `src/features/articles/` | Listado, búsqueda, filtros, fechas y componentes |
| `src/features/ingestion/` | Validación (Zod), normalización, UBIGEO y autenticación de la ingesta |
| `src/lib/supabase/` | Clientes de lectura (clave pública) y de escritura (clave secreta, solo en el servidor) |
| `supabase/migrations/` | Esquema, RLS, GRANTs y RPC `ingest_articles` |
| `supabase/tests/` | Pruebas pgTAP de seguridad y permisos |
| `docs/` | [Contrato de ingesta](docs/ingestion-contract.md) y [despliegue](docs/deploy.md) |

Seguridad: RLS activo en todas las tablas. El público solo puede leer y únicamente el rol `service_role` (usado por el endpoint) puede escribir mediante la RPC. Ningún secreto se expone en `NEXT_PUBLIC_*`.

## Desarrollo local

Requisitos: Node.js 24, pnpm y Docker (para Supabase local). Cada colaborador usa su propio Supabase local: no hace falta ningún acceso a producción.

```bash
pnpm install
pnpm exec supabase start      # levanta Postgres local, aplica las migraciones y el seed
pnpm exec supabase status     # muestra la URL y las claves locales
cp .env.example .env.local    # completa los valores (ver abajo)
pnpm dev                      # http://localhost:3000
```

El seed crea los dos medios, sin noticias. Para detener Supabase: `pnpm exec supabase stop`.

### Variables de entorno

| Variable | Descripción | Valor de ejemplo en local |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de Supabase | `http://127.0.0.1:54321` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública (solo lectura) | *Publishable key* de `supabase status` |
| `SUPABASE_SECRET_KEY` | Clave secreta; solo en el servidor | *Secret key* de `supabase status` |
| `INGESTION_API_TOKEN` | Token Bearer de la ingesta (mínimo 32 caracteres) | `local-dev-token-0123456789abcdef0123` |

Nunca subas `.env.local` ni valores reales: Git los ignora.

### Cargar noticias sintéticas

Con `pnpm dev` en marcha, envía el fixture de ejemplo (contenido inventado, sin texto de medios reales):

```bash
curl -X POST http://localhost:3000/api/ingestion/articles \
  -H "Authorization: Bearer local-dev-token-0123456789abcdef0123" \
  -H "Content-Type: application/json" \
  --data @src/features/ingestion/__fixtures__/scraper-sample.json
```

Respuesta esperada: `{"received":5,"inserted":5,"updated":0,"rejected":[]}`. Al repetirlo, las noticias se actualizan sin duplicarse.

### Pruebas y verificaciones

| Comando | Qué hace |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Genera los tipos de Next.js y ejecuta `tsc` |
| `pnpm test` | Pruebas unitarias con Vitest |
| `pnpm build` | Build de producción (no necesita variables de entorno) |
| `pnpm db:verify` | Reinicia la base local y ejecuta las pruebas pgTAP de RLS, permisos y RPC |

## Cómo contribuir

1. Haz un fork y crea una rama desde `main` (`feat/...`, `fix/...`).
2. Trabaja contra tu Supabase local. Si cambias el esquema, añade una migración nueva en `supabase/migrations/`; no edites las existentes.
3. Antes de abrir la PR, ejecuta `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y, si tocas la base de datos, `pnpm db:verify`.
4. Usa [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`…).
5. Abre una Pull Request contra `main` explicando qué cambia y por qué. La CI debe pasar.

Reglas del proyecto:

- No relajes las políticas RLS ni los GRANTs sin discutirlo antes en un issue.
- No incluyas contenido periodístico real (titulares, extractos o imágenes) en el código, las pruebas o la documentación: usa datos sintéticos.
- La interfaz y la documentación están en español neutro; el código, en inglés.

## Créditos

- Recopilación de noticias: [`piura-incident-collector`](https://github.com/yumikodev/piura-incident-collector), de [@yumikodev](https://github.com/yumikodev). Es un proyecto independiente y no forma parte de este repositorio.
- Las noticias pertenecen a sus medios. Piura Informa solo muestra el titular, la atribución y el enlace al original.
- Códigos UBIGEO verificados con datos del INEI.

## Licencia

El código de este repositorio se distribuye bajo la [licencia MIT](LICENSE).

**Excepción, identidad visual:** el nombre «Piura Informa», el logotipo y sus variantes (`public/brand/`, `src/app/favicon.ico`, `src/app/icon.png` y `src/app/apple-icon.png`) **no** están cubiertos por la licencia MIT. Todos los derechos reservados. Si publicas un fork, usa un nombre y un logotipo propios.
