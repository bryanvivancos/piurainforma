-- Piura Informa: initial schema (sources, articles, ingestion_runs), full-text search,
-- ingestion RPC, RLS and least-privilege grants.

create extension if not exists unaccent with schema extensions;

-- Full-text search configuration: Spanish stemming without accents.
create text search configuration public.spanish_unaccent (copy = pg_catalog.spanish);
alter text search configuration public.spanish_unaccent
  alter mapping for hword, hword_part, word with extensions.unaccent, spanish_stem;

-- Helpers that must not be exposed through the Data API.
create schema if not exists private;
revoke all on schema private from public;

-- array_to_string is STABLE; generated columns need an IMMUTABLE expression.
create function private.join_text_array(arr text[])
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$ select coalesce(pg_catalog.array_to_string(arr, ' '), '') $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.sources (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  name text not null check (char_length(name) between 1 and 120),
  domain text not null unique check (domain ~ '^[a-z0-9.-]{3,253}$'),
  website_url text not null check (website_url ~ '^https://' and char_length(website_url) <= 2048),
  is_active boolean not null default true,
  allow_images boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.articles (
  id bigint generated always as identity primary key,
  source_id bigint not null references public.sources (id),
  external_id text check (char_length(external_id) <= 200),
  title text not null check (char_length(title) between 1 and 500),
  description text check (char_length(description) <= 1000),
  original_url text not null check (original_url ~ '^https://' and char_length(original_url) <= 2048),
  image_url text check (image_url ~ '^https://' and char_length(image_url) <= 2048),
  author text check (char_length(author) <= 200),
  published_on date,
  relevance_score int not null default 0 check (relevance_score >= 0),
  categories text[] not null default '{}' check (cardinality(categories) <= 20),
  keywords text[] not null default '{}' check (cardinality(keywords) <= 50),
  locations text[] not null default '{}' check (cardinality(locations) <= 50),
  ubigeos text[] not null default '{}' check (cardinality(ubigeos) <= 50),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sort_date date not null,
  search_vector tsvector generated always as (
    setweight(to_tsvector('public.spanish_unaccent', title), 'A')
    || setweight(to_tsvector('public.spanish_unaccent', coalesce(description, '')), 'B')
    || setweight(
      to_tsvector(
        'public.spanish_unaccent',
        private.join_text_array(keywords) || ' ' || private.join_text_array(locations)
      ),
      'C'
    )
  ) stored,
  unique (source_id, original_url)
);

create index articles_sort_idx on public.articles (sort_date desc, first_seen_at desc);
create index articles_categories_idx on public.articles using gin (categories);
create index articles_ubigeos_idx on public.articles using gin (ubigeos);
create index articles_search_idx on public.articles using gin (search_vector);
create index articles_source_idx on public.articles (source_id);

create table public.ingestion_runs (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  received int not null check (received >= 0),
  inserted int not null check (inserted >= 0),
  updated int not null check (updated >= 0),
  rejected int not null check (rejected >= 0),
  status text not null check (status in ('success', 'partial', 'failed'))
);

create index ingestion_runs_received_at_idx on public.ingestion_runs (received_at desc);

-- ---------------------------------------------------------------------------
-- Ingestion RPC: upsert + run log in one transaction.
-- p_articles: array of already validated and normalized rows (see src/features/ingestion).
-- ---------------------------------------------------------------------------

create function public.ingest_articles(p_articles jsonb, p_received int, p_rejected int)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_inserted int := 0;
  v_updated int := 0;
  v_status text;
begin
  if jsonb_typeof(p_articles) is distinct from 'array' then
    raise exception 'p_articles must be a JSON array';
  end if;
  if p_received is null or p_rejected is null or p_rejected < 0
     or p_received < jsonb_array_length(p_articles) + p_rejected then
    raise exception 'inconsistent counters: received %, rejected %, articles %',
      p_received, p_rejected, jsonb_array_length(p_articles);
  end if;

  with input as (
    select *
    from jsonb_to_recordset(p_articles) as x (
      source_id bigint,
      external_id text,
      title text,
      description text,
      original_url text,
      image_url text,
      author text,
      published_on date,
      relevance_score int,
      categories text[],
      keywords text[],
      locations text[],
      ubigeos text[]
    )
  ),
  upserted as (
    insert into public.articles as a (
      source_id, external_id, title, description, original_url, image_url, author,
      published_on, relevance_score, categories, keywords, locations, ubigeos, sort_date
    )
    select
      i.source_id,
      nullif(i.external_id, ''),
      i.title,
      nullif(i.description, ''),
      i.original_url,
      nullif(i.image_url, ''),
      nullif(i.author, ''),
      i.published_on,
      coalesce(i.relevance_score, 0),
      coalesce(i.categories, '{}'),
      coalesce(i.keywords, '{}'),
      coalesce(i.locations, '{}'),
      coalesce(i.ubigeos, '{}'),
      coalesce(i.published_on, (now() at time zone 'America/Lima')::date)
    from input i
    on conflict (source_id, original_url) do update set
      external_id = coalesce(excluded.external_id, a.external_id),
      title = excluded.title,
      description = coalesce(excluded.description, a.description),
      image_url = coalesce(excluded.image_url, a.image_url),
      author = coalesce(excluded.author, a.author),
      published_on = coalesce(excluded.published_on, a.published_on),
      relevance_score = excluded.relevance_score,
      categories = case when cardinality(excluded.categories) > 0 then excluded.categories else a.categories end,
      keywords = case when cardinality(excluded.keywords) > 0 then excluded.keywords else a.keywords end,
      locations = case when cardinality(excluded.locations) > 0 then excluded.locations else a.locations end,
      ubigeos = case when cardinality(excluded.ubigeos) > 0 then excluded.ubigeos else a.ubigeos end,
      sort_date = coalesce(excluded.published_on, a.published_on, (a.first_seen_at at time zone 'America/Lima')::date),
      last_seen_at = now(),
      updated_at = now()
    returning (xmax = 0) as is_insert
  )
  select
    count(*) filter (where is_insert),
    count(*) filter (where not is_insert)
  into v_inserted, v_updated
  from upserted;

  v_status := case
    when p_rejected = 0 then 'success'
    when p_received > 0 and v_inserted + v_updated = 0 then 'failed'
    else 'partial'
  end;

  insert into public.ingestion_runs (received, inserted, updated, rejected, status)
  values (p_received, v_inserted, v_updated, p_rejected, v_status);

  return jsonb_build_object(
    'inserted', v_inserted,
    'updated', v_updated,
    'status', v_status
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security and grants (least privilege)
-- ---------------------------------------------------------------------------

alter table public.sources enable row level security;
alter table public.articles enable row level security;
alter table public.ingestion_runs enable row level security;

revoke all on public.sources, public.articles, public.ingestion_runs from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- Future objects in public must opt in to public access explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant select on public.sources, public.articles to anon, authenticated;
grant select (received_at, status) on public.ingestion_runs to anon, authenticated;

create policy "sources are publicly readable"
  on public.sources for select to anon, authenticated using (true);
create policy "articles are publicly readable"
  on public.articles for select to anon, authenticated using (true);
create policy "ingestion run status is publicly readable"
  on public.ingestion_runs for select to anon, authenticated using (true);

revoke execute on function public.ingest_articles(jsonb, int, int) from public, anon, authenticated;
grant execute on function public.ingest_articles(jsonb, int, int) to service_role;

-- The generated search_vector column calls this helper on write (service_role only).
grant usage on schema private to service_role;
revoke execute on function private.join_text_array(text[]) from public;
grant execute on function private.join_text_array(text[]) to service_role;
