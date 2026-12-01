begin;
create extension if not exists pgtap with schema extensions;

select plan(33);

-- RLS enabled on every table
select ok((select relrowsecurity from pg_class where oid = 'public.sources'::regclass), 'RLS on sources');
select ok((select relrowsecurity from pg_class where oid = 'public.articles'::regclass), 'RLS on articles');
select ok((select relrowsecurity from pg_class where oid = 'public.ingestion_runs'::regclass), 'RLS on ingestion_runs');

-- No write privileges for public roles (independent of RLS)
select is(
  (select count(*)::int
   from unnest(array['anon', 'authenticated']) as r(role),
        unnest(array['public.sources', 'public.articles', 'public.ingestion_runs']) as t(tbl),
        unnest(array['insert', 'update', 'delete', 'truncate']) as p(priv)
   where has_table_privilege(r.role, t.tbl, p.priv)),
  0,
  'anon and authenticated have no write privileges'
);

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'S'
     and (has_sequence_privilege('anon', c.oid, 'usage,update') or has_sequence_privilege('authenticated', c.oid, 'usage,update'))),
  0,
  'anon and authenticated cannot use sequences'
);
select throws_ok(
  $$ select public.ingest_articles('[{}]'::jsonb, 0, 0) $$,
  'P0001', null, 'inconsistent counters are rejected'
);

-- Seed
select is((select count(*)::int from public.sources where is_active), 3, 'three active seeded sources');
select is((select count(*)::int from public.sources where allow_images), 0, 'images disabled by default');
select is((select count(*)::int from public.sources where allow_excerpts), 0, 'excerpts disabled by default');

-- RPC: execute only for service_role
select ok(not has_function_privilege('anon', 'public.ingest_articles(jsonb,int,int)', 'execute'), 'anon cannot execute ingest_articles');
select ok(not has_function_privilege('authenticated', 'public.ingest_articles(jsonb,int,int)', 'execute'), 'authenticated cannot execute ingest_articles');
select ok(has_function_privilege('service_role', 'public.ingest_articles(jsonb,int,int)', 'execute'), 'service_role can execute ingest_articles');

-- service_role table privileges are explicit and minimal. Supabase Cloud does not grant
-- DML on new public tables to service_role by default (local does), so they must be
-- granted by migration: the ingestion endpoint reads sources and the security-invoker
-- RPC upserts articles and logs ingestion_runs.
select results_eq(
  $$ select t.tbl, array_agg(p.priv order by p.priv)
     from unnest(array['public.articles', 'public.ingestion_runs', 'public.sources']) as t(tbl),
          unnest(array['delete', 'insert', 'maintain', 'references', 'select', 'trigger', 'truncate', 'update']) as p(priv)
     where has_table_privilege('service_role', t.tbl, p.priv)
     group by t.tbl order by t.tbl $$,
  $$ values ('public.articles', array['insert', 'select', 'update']),
            ('public.ingestion_runs', array['insert']),
            ('public.sources', array['select']) $$,
  'service_role has exactly the table privileges ingestion needs'
);
select is(
  (select count(*)::int
   from unnest(array['public.sources_id_seq', 'public.articles_id_seq', 'public.ingestion_runs_id_seq']) as s(seq)
   where has_sequence_privilege('service_role', s.seq, 'usage,select,update')),
  0,
  'service_role needs no sequence privileges (identity columns), matching Cloud'
);

-- Collection now runs in the partner's Supabase; this project only receives articles.
select is(
  (select count(*)::int from cron.job where jobname = 'collect-news'),
  0,
  'collect-news cron job is not scheduled'
);

-- First ingestion (as service_role)
set local role service_role;
select is(
  public.ingest_articles(
    jsonb_build_array(
      jsonb_build_object(
        'source_id', (select id from public.sources where slug = 'el-tiempo'),
        'title', 'Inundación en Catacaos por lluvias intensas',
        'description', 'Vecinos reportan daños',
        'original_url', 'https://eltiempo.pe/local/inundacion-catacaos',
        'author', 'Redacción',
        'published_on', '2026-11-28',
        'relevance_score', 7,
        'categories', array['INUNDACIONES_HIDROLOGIA'],
        'keywords', array['lluvias'],
        'locations', array['catacaos'],
        'ubigeos', array['200104', '2001']
      ),
      jsonb_build_object(
        'source_id', (select id from public.sources where slug = 'el-regional-piura'),
        'title', 'Huaico afecta carretera',
        'original_url', 'https://elregionalpiura.com.pe/huaico',
        'relevance_score', 3
      )
    ),
    3, 1
  ),
  '{"inserted": 2, "updated": 0, "status": "partial"}'::jsonb,
  'first batch inserts two rows, partial run'
);
reset role;

select is(
  (select sort_date from public.articles where original_url = 'https://elregionalpiura.com.pe/huaico'),
  (now() at time zone 'America/Lima')::date,
  'sort_date falls back to Lima date of first_seen_at'
);
select is(
  (select published_on from public.articles where original_url = 'https://elregionalpiura.com.pe/huaico'),
  null::date,
  'missing published date stays null'
);

-- Simulate an older first_seen_at to prove it is never overwritten
update public.articles set first_seen_at = '2026-11-01T12:00:00Z'
where original_url = 'https://eltiempo.pe/local/inundacion-catacaos';

-- Repeat with empty values: must update, not duplicate, not blank existing data
set local role service_role;
select is(
  public.ingest_articles(
    jsonb_build_array(
      jsonb_build_object(
        'source_id', (select id from public.sources where slug = 'el-tiempo'),
        'title', 'Inundación en Catacaos por lluvias intensas (actualizado)',
        'description', '',
        'original_url', 'https://eltiempo.pe/local/inundacion-catacaos',
        'author', '',
        'published_on', null,
        'relevance_score', 8,
        'categories', array[]::text[],
        'locations', array[]::text[]
      )
    ),
    1, 0
  ),
  '{"inserted": 0, "updated": 1, "status": "success"}'::jsonb,
  'repeat batch updates instead of inserting'
);
reset role;

select is((select count(*)::int from public.articles), 2, 'no duplicate rows after repeat');
select is(
  (select first_seen_at from public.articles where original_url = 'https://eltiempo.pe/local/inundacion-catacaos'),
  '2026-11-01T12:00:00Z'::timestamptz,
  'first_seen_at is never overwritten'
);
select results_eq(
  $$ select description, author, published_on, categories, locations, relevance_score
     from public.articles where original_url = 'https://eltiempo.pe/local/inundacion-catacaos' $$,
  $$ values ('Vecinos reportan daños'::text, 'Redacción'::text, '2026-11-28'::date,
            array['INUNDACIONES_HIDROLOGIA']::text[], array['catacaos']::text[], 8) $$,
  'empty values never replace existing ones'
);

-- Failed run: something received, nothing accepted
set local role service_role;
select is(
  public.ingest_articles('[]'::jsonb, 2, 2),
  '{"inserted": 0, "updated": 0, "status": "failed"}'::jsonb,
  'all rejected marks the run as failed'
);
select is(
  public.ingest_articles('[]'::jsonb, 0, 0),
  '{"inserted": 0, "updated": 0, "status": "success"}'::jsonb,
  'empty batch is a success'
);
reset role;
select is((select count(*)::int from public.ingestion_runs), 4, 'every call logs a run');

-- Full-text search ignores accents and stems Spanish words
select is(
  (select count(*)::int from public.articles
   where search_vector @@ websearch_to_tsquery('public.spanish_unaccent', 'inundacion')),
  1,
  'search matches without accents'
);
select is(
  (select count(*)::int from public.articles
   where search_vector @@ websearch_to_tsquery('public.spanish_unaccent', 'catacaos lluvia')),
  1,
  'search matches stemmed keywords and locations'
);

-- anon: read public data only
set local role anon;
select is((select count(*)::int from public.articles), 2, 'anon can read articles');
select is((select count(*)::int from public.ingestion_runs where status = 'success'), 2, 'anon can read run status');
select throws_ok(
  $$ select inserted from public.ingestion_runs $$,
  '42501', null, 'anon cannot read run counters'
);
select throws_ok(
  $$ insert into public.articles (source_id, title, original_url, sort_date) values (1, 'x', 'https://eltiempo.pe/x', current_date) $$,
  '42501', null, 'anon cannot insert articles'
);
select throws_ok(
  $$ select public.ingest_articles('[]'::jsonb, 0, 0) $$,
  '42501', null, 'anon cannot call ingest_articles'
);
reset role;

set local role authenticated;
select throws_ok(
  $$ delete from public.sources $$,
  '42501', null, 'authenticated cannot delete sources'
);
reset role;

select * from finish();
rollback;
