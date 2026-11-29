# Despliegue

Pasos manuales para publicar tu propia instancia de Piura Informa en Supabase Cloud (plan Free) y Vercel (plan Hobby).

Genera `INGESTION_API_TOKEN` con `openssl rand -hex 32` y guárdalo en un gestor de contraseñas. Lo usan Vercel y el recopilador que envía las noticias. No lo pegues en el repositorio.

## 1. Supabase Cloud

1. Crea un proyecto en la región **South America (São Paulo) `sa-east-1`**, la más cercana a Piura. Guarda la contraseña de la base de datos.
2. Desde el repositorio:
   ```bash
   pnpm exec supabase login
   pnpm exec supabase link --project-ref <ref>
   pnpm exec supabase db push --remote --include-seed --dry-run   # revisar migraciones + seed
   pnpm exec supabase db push --remote --include-seed
   ```
   En la CLI 3, `db push` sin `--remote` actúa sobre la base local.
3. En **Project Settings → API Keys**, copia la URL del proyecto, la *publishable key* y la *secret key*.

> **Permisos de `service_role`:** Supabase Cloud no concede DML sobre tablas nuevas de `public` a `service_role` (el entorno local sí). Cada tabla que use la ingesta necesita un `grant` explícito en una migración; ver `20261129020000_service_role_ingestion_grants.sql`. Sin él, el endpoint responde 500 `ingestion_failed` con `permission denied for table ...` en los logs.

## 2. Vercel

1. Importa tu repositorio (o tu fork) en Vercel. El framework se detecta solo (Next.js).
2. En **Settings → Environment Variables (Production)**, define:

   | Variable | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | *publishable key* |
   | `SUPABASE_SECRET_KEY` | *secret key* |
   | `INGESTION_API_TOKEN` | el token generado |

3. En **Settings → Functions → Function Region**, elige **São Paulo (`gru1`)**, cerca de la base.
4. Despliega y anota el dominio (`https://<proyecto>.vercel.app`).

## 3. Recopilación automática

La recopilación (scraper y programación) la hace [`piura-incident-collector`](https://github.com/yumikodev/piura-incident-collector), fuera de este repositorio, y envía las noticias a `POST /api/ingestion/articles` con `INGESTION_API_TOKEN` (ver `docs/ingestion-contract.md`). Este proyecto solo las recibe y las guarda. Las migraciones `*_collect_news_cron.sql` son históricas: la segunda desprograma el cron que creaba la primera.

Para comprobar las ingestas recibidas:

```sql
select received_at, status, received, inserted, updated, rejected from ingestion_runs order by received_at desc limit 5;
```

## 4. Desarrollo local contra Supabase Cloud

Crea `.env.local`, que Git ignora, con los valores de la nube:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

Luego ejecuta `pnpm dev`. Para ver la aplicación basta con la clave pública: no copies la secret key a tu máquina salvo que necesites probar la ingesta.

## Límites del plan gratuito

- **Supabase Free:** 500 MB de base, 5 GB de egress y 2 proyectos. **El proyecto se pausa tras 1 semana de inactividad.** Las ingestas y las visitas deberían mantenerlo activo; revisa el panel durante la primera semana.
- **Vercel Hobby:** solo uso personal o no comercial (sin publicidad ni cobros). Incluye 100 GB de transferencia y 1 M de invocaciones al mes.
