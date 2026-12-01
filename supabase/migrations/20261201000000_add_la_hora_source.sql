-- Register Diario La Hora as a monitored source.
-- Images and excerpts stay disabled until reuse permission is confirmed (D5).
-- Idempotent: safe to run more than once.
insert into public.sources (slug, name, domain, website_url, is_active, allow_images, allow_excerpts)
values ('la-hora', 'Diario La Hora', 'lahora.pe', 'https://lahora.pe', true, false, false)
on conflict (slug) do nothing;
