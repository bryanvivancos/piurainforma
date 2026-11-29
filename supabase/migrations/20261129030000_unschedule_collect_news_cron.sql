-- News collection (scraper + schedule) now runs in the partner's own Supabase project.
-- This project only receives articles through the ingestion endpoint, so the
-- collect-news job created in 20261129000000_collect_news_cron.sql is removed.
-- Idempotent: does nothing if the job does not exist.
select cron.unschedule(jobid) from cron.job where jobname = 'collect-news';
