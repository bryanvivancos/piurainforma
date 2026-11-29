-- Schedules the collect-news Edge Function every 15 minutes (decision D1).
-- Requires two Vault secrets, created per environment and never committed:
--   select vault.create_secret('<project url>', 'project_url');
--   select vault.create_secret('<same value as the COLLECT_NEWS_SECRET function secret>', 'collect_news_secret');
-- Without them the job runs and fails harmlessly (see cron.job_run_details).

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'collect-news',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
      || '/functions/v1/collect-news',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'collect_news_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 5000
  );
  $$
);
