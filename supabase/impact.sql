-- Rawiya Impact: optional cloud tables with row-level security.
-- Run once in the Supabase SQL editor.
--
-- Nothing syncs until a person is signed in AND has a row in impact_roles.
-- Add those rows from the SQL editor or a trusted server. Players cannot give
-- themselves a role. Example:
--   insert into impact_roles (user_id, role, circle) values ('<auth user id>', 'member', 'JAR');
--   insert into impact_roles (user_id, role, organisation) values ('<auth user id>', 'organiser', 'mosque');
-- For the charity role, organisation must be the partner id used in the app:
-- kitchen, books or relief.

begin;

create table if not exists public.impact_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('member', 'organiser', 'sponsor', 'charity')),
  circle text not null default '',
  organisation text not null default ''
);

create table if not exists public.impact_campaigns (
  id text primary key,
  owner uuid not null default auth.uid() references auth.users (id),
  cap numeric(12, 2) not null check (cap > 0),
  data jsonb not null
);

-- type: weekly initiative, legacy project, legacy question, or Circle details.
create table if not exists public.impact_submissions (
  id text primary key,
  type text not null check (type in ('weekly', 'legacy', 'legacy-item', 'circle')),
  circle text not null,
  data jsonb not null
);

create table if not exists public.impact_verifications (
  id text primary key references public.impact_submissions (id),
  circle text not null,
  verified_by uuid not null default auth.uid() references auth.users (id),
  verified_at timestamptz not null default now(),
  data jsonb not null
);

create table if not exists public.impact_ledger (
  id text primary key,
  campaign_id text not null references public.impact_campaigns (id),
  verification_id text not null references public.impact_verifications (id),
  amount numeric(12, 2) not null check (amount > 0),
  data jsonb not null,
  delivered_at timestamptz,
  delivered_by text,
  unique (campaign_id, verification_id)
);

-- Role lookups run with the owner's rights, so policies can use them without
-- opening the roles table. They only ever answer for the current user.
create or replace function public.impact_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from public.impact_roles where user_id = (select auth.uid()) $$;

create or replace function public.impact_circle() returns text
language sql stable security definer set search_path = ''
as $$ select circle from public.impact_roles where user_id = (select auth.uid()) $$;

create or replace function public.impact_organisation() returns text
language sql stable security definer set search_path = ''
as $$ select organisation from public.impact_roles where user_id = (select auth.uid()) $$;

revoke all on function public.impact_role(), public.impact_circle(), public.impact_organisation() from public, anon;
grant execute on function public.impact_role(), public.impact_circle(), public.impact_organisation() to authenticated;

-- A submission never changes its Circle or type. A Circle cannot approve its
-- own question, and other Circles may only review a question or mark it played.
create or replace function public.impact_guard_submission() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.type = 'legacy-item' and coalesce(new.data ->> 'status', '') <> 'pending'
       and public.impact_role() is distinct from 'organiser' then
      raise exception 'New questions must start as pending';
    end if;
    return new;
  end if;
  if new.id <> old.id or new.circle <> old.circle or new.type <> old.type then
    raise exception 'The Circle and type cannot change';
  end if;
  if old.type = 'legacy-item' and public.impact_role() = 'member' then
    if public.impact_circle() = old.circle then
      if new.data ->> 'status' is distinct from old.data ->> 'status' then
        raise exception 'A Circle cannot review its own question';
      end if;
    elsif (new.data - 'status' - 'reviewedBy' - 'playedBy' - 'updated')
          is distinct from (old.data - 'status' - 'reviewedBy' - 'playedBy' - 'updated') then
      raise exception 'Another Circle cannot edit this question';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists impact_guard_submission on public.impact_submissions;
create trigger impact_guard_submission before insert or update on public.impact_submissions
for each row execute function public.impact_guard_submission();

-- The cap holds even when two organisers confirm at the same moment.
create or replace function public.impact_guard_cap() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  top numeric;
  used numeric;
begin
  select cap into top from public.impact_campaigns where id = new.campaign_id for update;
  select coalesce(sum(amount), 0) into used from public.impact_ledger where campaign_id = new.campaign_id and id <> new.id;
  if top is null or used + new.amount > top then
    raise exception 'This pledge would pass the campaign cap';
  end if;
  return new;
end $$;

drop trigger if exists impact_guard_cap on public.impact_ledger;
create trigger impact_guard_cap before insert on public.impact_ledger
for each row execute function public.impact_guard_cap();

revoke all on function public.impact_guard_submission(), public.impact_guard_cap() from public, anon, authenticated;

alter table public.impact_roles enable row level security;
alter table public.impact_campaigns enable row level security;
alter table public.impact_submissions enable row level security;
alter table public.impact_verifications enable row level security;
alter table public.impact_ledger enable row level security;

revoke all on public.impact_roles, public.impact_campaigns, public.impact_submissions, public.impact_verifications, public.impact_ledger from anon, authenticated;
grant select on public.impact_roles to authenticated;
grant select, insert, update on public.impact_campaigns, public.impact_submissions to authenticated;
grant select, insert on public.impact_verifications, public.impact_ledger to authenticated;
-- A pledge is permanent. Only its delivery can be recorded later.
grant update (delivered_at, delivered_by) on public.impact_ledger to authenticated;

drop policy if exists "own role" on public.impact_roles;
create policy "own role" on public.impact_roles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "read campaigns" on public.impact_campaigns;
create policy "read campaigns" on public.impact_campaigns for select to authenticated
  using ((select public.impact_role()) is not null);
drop policy if exists "sponsor creates campaign" on public.impact_campaigns;
create policy "sponsor creates campaign" on public.impact_campaigns for insert to authenticated
  with check ((select public.impact_role()) = 'sponsor' and owner = (select auth.uid()));
drop policy if exists "sponsor updates own campaign" on public.impact_campaigns;
create policy "sponsor updates own campaign" on public.impact_campaigns for update to authenticated
  using ((select public.impact_role()) = 'sponsor' and owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

-- Submissions contain player names, so sponsors and charities cannot read them.
drop policy if exists "read submissions" on public.impact_submissions;
create policy "read submissions" on public.impact_submissions for select to authenticated
  using (
    (select public.impact_role()) = 'organiser'
    or ((select public.impact_role()) = 'member' and (circle = (select public.impact_circle()) or type = 'legacy-item'))
  );
drop policy if exists "add submissions" on public.impact_submissions;
create policy "add submissions" on public.impact_submissions for insert to authenticated
  with check (
    (select public.impact_role()) = 'organiser'
    or ((select public.impact_role()) = 'member' and circle = (select public.impact_circle()))
  );
drop policy if exists "update submissions" on public.impact_submissions;
create policy "update submissions" on public.impact_submissions for update to authenticated
  using (
    (select public.impact_role()) = 'organiser'
    or ((select public.impact_role()) = 'member' and (circle = (select public.impact_circle()) or type = 'legacy-item'))
  )
  with check (
    (select public.impact_role()) = 'organiser'
    or ((select public.impact_role()) = 'member' and (circle = (select public.impact_circle()) or type = 'legacy-item'))
  );

drop policy if exists "read verifications" on public.impact_verifications;
create policy "read verifications" on public.impact_verifications for select to authenticated
  using ((select public.impact_role()) in ('organiser', 'sponsor', 'charity') or circle = (select public.impact_circle()));
drop policy if exists "organiser verifies" on public.impact_verifications;
create policy "organiser verifies" on public.impact_verifications for insert to authenticated
  with check ((select public.impact_role()) = 'organiser' and verified_by = (select auth.uid()));

drop policy if exists "read ledger" on public.impact_ledger;
create policy "read ledger" on public.impact_ledger for select to authenticated
  using ((select public.impact_role()) is not null);
drop policy if exists "organiser releases pledge" on public.impact_ledger;
create policy "organiser releases pledge" on public.impact_ledger for insert to authenticated
  with check ((select public.impact_role()) = 'organiser' and delivered_at is null and delivered_by is null);
drop policy if exists "charity confirms delivery" on public.impact_ledger;
create policy "charity confirms delivery" on public.impact_ledger for update to authenticated
  using ((select public.impact_role()) = 'charity' and data ->> 'charity' = (select public.impact_organisation()) and delivered_at is null)
  with check ((select public.impact_role()) = 'charity' and delivered_at is not null and delivered_by = (select public.impact_organisation()));

commit;
