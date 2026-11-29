-- Excerpts are shown only for sources that authorized their reproduction (decision 2026-11-29).
-- The text is still stored for search; the public listing hides it unless this flag is true.
alter table public.sources add column allow_excerpts boolean not null default false;
