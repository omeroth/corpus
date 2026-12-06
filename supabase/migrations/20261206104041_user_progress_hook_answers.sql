-- Dialogue hooks v1 (philosophy ch1). Adds a jsonb column to
-- user_progress to hold the per-key user answer map:
--   { [hookKey]: { text, i, written, day, at } }
-- Client merges by `at` on login (newer wins per key); server never
-- rewrites. Sync tolerates the column being absent so the rollout
-- can be data-first: ship the client, apply this migration, then
-- enable the PostHog flag.
alter table public.user_progress
  add column if not exists hook_answers jsonb not null default '{}'::jsonb;

comment on column public.user_progress.hook_answers is
  'Dialogue hooks answers keyed by hook key; client merges by `at` on login (newer wins per key).';
