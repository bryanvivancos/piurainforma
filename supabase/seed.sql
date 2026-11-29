-- Initial news sources. Images stay disabled until reuse permission is confirmed (D5).
insert into public.sources (slug, name, domain, website_url)
values
  ('el-tiempo', 'El Tiempo', 'eltiempo.pe', 'https://eltiempo.pe'),
  ('el-regional-piura', 'El Regional Piura', 'elregionalpiura.com.pe', 'https://elregionalpiura.com.pe')
on conflict (slug) do nothing;
