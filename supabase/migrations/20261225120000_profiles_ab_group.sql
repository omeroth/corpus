-- Adds the interactive-ch1 A/B group column.
--
-- IMPORTANT NOTE FOR THE OPERATOR:
-- You asked for `profiles.ab_group`. This repo has no `profiles` table —
-- every per-user row lives in `public.user_progress` (see every
-- `sb.from('user_progress')` call in index.html, around line 32754).
-- To keep the sticky-across-reinstall semantics working with the
-- existing sync path, this migration adds the column to
-- `public.user_progress` instead. If you prefer a dedicated `profiles`
-- table, create it first and move this column there; the client code
-- in this release reads/writes via the user_progress client row and
-- gracefully no-ops when the column is missing (see _abGroup* in
-- index.html).
--
-- The client stores the assignment in localStorage first (so a brand-new
-- install before login still gets a coin flip) and then mirrors it here
-- the first time the user authenticates OR when the next sync runs.
-- On a new device for an existing account, the client reads this column
-- before the local coin flip, so the assignment is sticky across
-- reinstall + login.
--
-- Values: 'control' | 'interactive' | null (null = never assigned).
-- The client refuses to write any other value; if a bogus value is
-- somehow stored, the client treats it as null and reassigns on next
-- eligible open.
--
-- NOT applied by the migration script here — give the SQL to the
-- operator and let them run `supabase db push` manually.

alter table public.user_progress
  add column if not exists ab_group text default null;

-- Constrain to the two valid values (or null). A check constraint is
-- preferred over an enum so future A/B tests can reuse the column
-- without a type migration — if we later add a third arm, relax the
-- check in place.
alter table public.user_progress
  drop constraint if exists user_progress_ab_group_valid;

alter table public.user_progress
  add constraint user_progress_ab_group_valid
  check (ab_group is null or ab_group in ('control', 'interactive'));

-- RLS verification (RUN THIS AFTER APPLY).
--
-- `user_progress` RLS is managed by an earlier migration not in this
-- folder (the initial-schema migration lives in the Supabase dashboard
-- or in a prior project snapshot). Confirm the column inherits the
-- row-level update policy — the user must only be able to update their
-- own row's ab_group.
--
--   select polname, polcmd, qual, with_check
--   from   pg_policy
--   where  polrelid = 'public.user_progress'::regclass;
--
-- Expect at minimum one UPDATE policy with `((auth.uid() = user_id))`
-- or equivalent. If a column-level policy ever restricts writes to a
-- whitelist (unusual), ab_group must be added to that whitelist.
--
-- Smoke test with a non-owner session:
--
--   -- As user A: should succeed
--   update public.user_progress
--      set ab_group = 'control'
--    where user_id = auth.uid();
--
--   -- As user B targeting A's row: should return 0 rows / permission error
--   update public.user_progress
--      set ab_group = 'control'
--    where user_id = '<A_UUID>';
