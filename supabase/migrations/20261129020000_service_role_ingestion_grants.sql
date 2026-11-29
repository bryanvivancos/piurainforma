-- Explicit, minimal table privileges for service_role (ingestion endpoint).
--
-- Supabase Cloud does not grant DML on new public tables to service_role by default
-- (its default ACL only carries TRUNCATE, REFERENCES, TRIGGER and MAINTAIN), while the
-- local stack grants everything. The ingestion endpoint failed in Cloud with
-- "permission denied for table sources". Grant exactly what ingestion needs, and revoke
-- the rest so local and Cloud converge on the same least-privilege state.
--
-- - sources: the endpoint loads active sources (SELECT).
-- - articles: the security-invoker RPC upserts with ON CONFLICT ... RETURNING
--   (INSERT, UPDATE, SELECT).
-- - ingestion_runs: the RPC logs each run (INSERT).
-- RLS stays enabled; service_role bypasses it by design, privileges are the boundary.

revoke all on public.sources, public.articles, public.ingestion_runs from service_role;

grant select on public.sources to service_role;
grant select, insert, update on public.articles to service_role;
grant insert on public.ingestion_runs to service_role;

-- Identity columns generate values without sequence privileges; Cloud grants none to
-- service_role, so drop the local-only ones to keep both environments identical.
revoke all on sequence public.sources_id_seq, public.articles_id_seq, public.ingestion_runs_id_seq
  from service_role;
