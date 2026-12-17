-- Rawiya online Circles: up to five guests share points, a weekly mission, Harvests and votes.
--
-- Players can read their own Circle and nothing else. They cannot write to any table:
-- every change goes through a function below, which checks who is asking and decides
-- the points itself. Needs Anonymous Sign-Ins turned on (Authentication > Providers).

begin;

-- ------------------------------------------------------------------ Settings
create table public.circle_rewards (
  activity text primary key,
  repeat text not null check (repeat in ('once', 'daily', 'weekly')),
  points int not null check (points >= 0),
  per_answer int not null default 0,
  max_answers int not null default 0
);
-- Printed by `node rewards.mjs`. test/circle.sql.test.mjs fails if the game and this list differ.
insert into public.circle_rewards (activity, repeat, points, per_answer, max_answers) values
 ('mission:house', 'once', 18, 0, 0),
 ('mission:lantern', 'once', 30, 0, 0),
 ('mission:supplies', 'once', 18, 0, 0),
 ('mission:garden', 'once', 18, 0, 0),
 ('mission:market', 'once', 18, 0, 0),
 ('mission:support', 'once', 30, 0, 0),
 ('mission:baskets', 'once', 18, 0, 0),
 ('mission:change', 'once', 10, 0, 0),
 ('mission:tools', 'once', 10, 0, 0),
 ('mission:chimes', 'once', 18, 0, 0),
 ('mission:shade', 'once', 10, 0, 0),
 ('mission:water', 'once', 30, 0, 0),
 ('mission:bread', 'once', 10, 0, 0),
 ('mission:compass', 'once', 18, 0, 0),
 ('mission:weights', 'once', 18, 0, 0),
 ('mission:colours', 'once', 30, 0, 0),
 ('mission:boats', 'once', 18, 0, 0),
 ('mission:mosaic', 'once', 10, 0, 0),
 ('mission:ihsan-rahma', 'once', 10, 0, 0),
 ('mission:ihsan-amanah', 'once', 18, 0, 0),
 ('mission:ihsan-karam', 'once', 18, 0, 0),
 ('mission:ihsan-mas2uliyya', 'once', 30, 0, 0),
 ('tale:jar-harira', 'once', 10, 2, 4),
 ('tale:jar-hammer', 'once', 10, 2, 5),
 ('tale:jar-small-acts', 'once', 10, 2, 5),
 ('tale:jar-letters', 'once', 10, 2, 1),
 ('tale:ilm-page', 'once', 10, 2, 5),
 ('tale:ilm-market', 'once', 10, 2, 4),
 ('tale:ilm-timeline', 'once', 10, 2, 5),
 ('tale:ilm-scholars', 'once', 10, 2, 3),
 ('tale:ard-channel', 'once', 10, 2, 5),
 ('tale:ard-well', 'once', 10, 2, 4),
 ('tale:ard-measure', 'once', 10, 2, 5),
 ('tale:ard-pipes', 'once', 10, 2, 2),
 ('tale:ard-rain', 'once', 10, 2, 2),
 ('errand:0', 'daily', 18, 0, 0),
 ('errand:1', 'daily', 18, 0, 0),
 ('errand:2', 'daily', 18, 0, 0),
 ('errand:3', 'daily', 18, 0, 0),
 ('errand:4', 'daily', 18, 0, 0),
 ('errand:5', 'daily', 18, 0, 0),
 ('weekly', 'weekly', 0, 0, 0)
;

create table public.circle_projects (
  id text primary key,
  goal int not null check (goal > 0),
  position int not null
);
insert into public.circle_projects values ('water', 900, 1), ('food', 500, 2), ('flood', 800, 3), ('community', 600, 4), ('green', 400, 5);

-- -------------------------------------------------------------------- Tables
create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 22),
  join_code text not null unique check (join_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  leader_id uuid not null references auth.users (id),
  status text not null default 'active' check (status in ('active', 'closed')),
  max_members int not null default 5 check (max_members between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A member who leaves keeps their row, so the points they gave stay with the Circle.
create table public.circle_members (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 22),
  avatar_id smallint not null default 0 check (avatar_id in (0, 1)),
  individual_points int not null default 0 check (individual_points >= 0),
  missions int not null default 0,
  membership_role text not null default 'member' check (membership_role in ('leader', 'member')),
  joined_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  left_at timestamptz,
  unique (circle_id, user_id)
);
create unique index circle_members_one_circle on public.circle_members (user_id) where left_at is null;
create unique index circle_members_one_name on public.circle_members (circle_id, lower(display_name)) where left_at is null;

-- One row for each reward. The unique keys are what stop a reward being paid twice,
-- even if the player leaves and joins another Circle or a request is sent again.
create table public.circle_activities (
  id bigint generated always as identity primary key,
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  activity text not null references public.circle_rewards (activity),
  period text not null default '',
  points int not null check (points >= 0),
  request_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, activity, period),
  unique (user_id, request_id)
);
create index circle_activities_circle on public.circle_activities (circle_id, activity, period);

create table public.circle_harvests (
  id text primary key,
  circle_id uuid not null references public.circles (id) on delete cascade,
  no int not null,
  goal int not null,
  size int not null,
  shares jsonb not null,
  voters uuid[] not null,
  status text not null default 'ready' check (status in ('ready', 'committed', 'sent', 'confirmed')),
  leader_must_choose boolean not null default false,
  tied text[] not null default '{}',
  tie_broken boolean not null default false,
  project text references public.circle_projects (id),
  amount int not null default 0,
  opened_at timestamptz not null default now(),
  closes_at timestamptz not null default now() + interval '48 hours',
  decided_at timestamptz,
  sent_at timestamptz,
  confirmed_at timestamptz,
  unique (circle_id, no)
);

create table public.circle_votes (
  harvest_id text not null references public.circle_harvests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  project text not null references public.circle_projects (id),
  created_at timestamptz not null default now(),
  primary key (harvest_id, user_id)
);

-- Things the whole Circle did together.
create table public.circle_achievements (
  circle_id uuid not null references public.circles (id) on delete cascade,
  key text not null,
  achieved_at timestamptz not null default now(),
  primary key (circle_id, key)
);

-- ---------------------------------------------------------- Internal helpers
create function public.circle__is_member(p_circle uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.circle_members where circle_id = p_circle and user_id = (select auth.uid()) and left_at is null) $$;

create function public.circle__clean(p_text text) returns text
language sql immutable set search_path = ''
as $$ select left(btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[\u0001-\u001f‎‏‪-‮⁦-⁩<>]', '', 'g'), '\s+', ' ', 'g')), 22) $$;

create function public.circle__week() returns text
language sql stable set search_path = ''
as $$ select to_char(date_trunc('week', now() at time zone 'utc'), 'YYYY-MM-DD') $$;

-- Finds the caller's Circle and locks it, so two changes can never overlap.
create function public.circle__mine() returns public.circles
language plpgsql security definer set search_path = ''
as $$
declare
  found_id uuid;
  c public.circles;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select circle_id into found_id from public.circle_members where user_id = auth.uid() and left_at is null;
  if found_id is null then raise exception 'no_circle'; end if;
  select * into c from public.circles where id = found_id for update;
  -- The membership may have ended while this call waited for the lock.
  if not public.circle__is_member(found_id) then raise exception 'no_circle'; end if;
  return c;
end $$;

-- Tells every connected member to fetch the new state. The message itself has no data.
create function public.circle__changed(p_circle uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.circles set updated_at = now() where id = p_circle;
  perform realtime.send('{}'::jsonb, 'changed', 'circle:' || p_circle::text, true);
end $$;

create function public.circle__achieve(p_circle uuid, p_key text) returns void
language sql security definer set search_path = ''
as $$ insert into public.circle_achievements (circle_id, key) values (p_circle, p_key) on conflict do nothing $$;

create function public.circle__funded(p_circle uuid, p_project text) returns int
language sql stable security definer set search_path = ''
as $$ select coalesce(sum(amount), 0)::int from public.circle_harvests where circle_id = p_circle and project = p_project $$;

-- A fully funded project leaves the ballot unless every project is full.
create function public.circle__ballot(p_circle uuid) returns text[]
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select array_agg(id order by position) from public.circle_projects where public.circle__funded(p_circle, id) < goal),
    (select array_agg(id order by position) from public.circle_projects))
$$;

create function public.circle__fund(p_harvest text, p_project text, p_tie boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  h public.circle_harvests;
  used int;
begin
  select * into h from public.circle_harvests where id = p_harvest;
  select coalesce(sum(amount), 0) into used from public.circle_harvests where circle_id = h.circle_id;
  update public.circle_harvests set project = p_project, status = 'committed', decided_at = now(),
    leader_must_choose = false, tie_broken = p_tie,
    amount = least((array[60, 90, 120, 150, 180])[h.size], greatest(0, 5000 - used))
  where id = p_harvest;
end $$;

-- Closes a vote when everyone has voted or 48 hours have passed. The Leader settles a tie.
create function public.circle__settle(p_circle uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  h public.circle_harvests;
  lead uuid;
  lead_vote text;
  winners text[];
  votes int;
  changed boolean := false;
begin
  select leader_id into lead from public.circles where id = p_circle;
  for h in select * from public.circle_harvests where circle_id = p_circle and status = 'ready' and not leader_must_choose order by no loop
    select count(*) into votes from public.circle_votes where harvest_id = h.id;
    continue when votes < cardinality(h.voters) and now() < h.closes_at;
    if votes = 0 then
      winners := public.circle__ballot(p_circle);
    else
      select array_agg(ranked.project order by ranked.project) into winners from (
        select v.project, rank() over (order by count(*) desc) as place from public.circle_votes v where v.harvest_id = h.id group by v.project
      ) ranked where ranked.place = 1;
    end if;
    select project into lead_vote from public.circle_votes where harvest_id = h.id and user_id = lead;
    if cardinality(winners) = 1 then
      perform public.circle__fund(h.id, winners[1], false);
    elsif lead_vote = any (winners) then
      update public.circle_harvests set tied = winners where id = h.id;
      perform public.circle__fund(h.id, lead_vote, true);
    else
      update public.circle_harvests set tied = winners, leader_must_choose = true where id = h.id;
    end if;
    changed := true;
  end loop;
  return changed;
end $$;

-- Each Harvest uses exactly one goal's worth of points. Anything above stays for the next.
create function public.circle__unlock(p_circle uuid, p_last uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles;
  people uuid[];
  headcount int;
  goal_now int;
  points_left int;
  need int;
  part int;
  next_no int;
  share jsonb;
  m record;
begin
  select * into c from public.circles where id = p_circle;
  select array_agg(user_id order by joined_at), count(*) into people, headcount from public.circle_members where circle_id = p_circle and left_at is null;
  goal_now := (array[120, 220, 320, 420, 500])[headcount];
  loop
    select (select sum(individual_points) from public.circle_members where circle_id = p_circle)
         - (select coalesce(sum(goal), 0) from public.circle_harvests where circle_id = p_circle) into points_left;
    exit when points_left < goal_now;
    need := goal_now;
    share := '{}';
    -- The newest points are the ones carried forward, so the last earner is counted last.
    for m in select cm.user_id, cm.individual_points - (
        select coalesce(sum((ch.shares ->> cm.user_id::text)::int), 0) from public.circle_harvests ch where ch.circle_id = p_circle) as spare
      from public.circle_members cm where cm.circle_id = p_circle order by (cm.user_id = p_last), cm.joined_at loop
      part := least(need, greatest(0, m.spare));
      if part > 0 then share := share || jsonb_build_object(m.user_id::text, part); end if;
      need := need - part;
    end loop;
    select coalesce(max(no), 0) + 1 into next_no from public.circle_harvests where circle_id = p_circle;
    insert into public.circle_harvests (id, circle_id, no, goal, size, shares, voters)
    values ('HV-' || c.join_code || '-' || lpad(next_no::text, 3, '0'), p_circle, next_no, goal_now, headcount, share, people);
    perform public.circle__achieve(p_circle, 'first-harvest');
  end loop;
end $$;

create function public.circle__state(p_circle uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id, 'name', c.name, 'code', c.join_code, 'leader', c.leader_id, 'created', c.created_at, 'updated', c.updated_at,
    'max', c.max_members, 'week', public.circle__week(),
    'members', (select jsonb_agg(jsonb_build_object('id', m.user_id, 'name', m.display_name, 'hero', m.avatar_id, 'points', m.individual_points,
        'missions', m.missions, 'joined', m.joined_at, 'last', m.last_active_at, 'left', m.left_at is not null,
        'rounds', (select count(*) from public.circle_activities a where a.user_id = m.user_id and a.activity = 'weekly' and a.period like public.circle__week() || ':%')
      ) order by m.joined_at) from public.circle_members m where m.circle_id = c.id),
    'harvests', coalesce((select jsonb_agg((to_jsonb(h) - 'circle_id') || jsonb_build_object('votes',
        -- While a vote is open the others can see who has voted, but not for what.
        coalesce((select jsonb_object_agg(v.user_id, case when h.status = 'ready' and not h.leader_must_choose and v.user_id <> auth.uid() then 'hidden' else v.project end)
          from public.circle_votes v where v.harvest_id = h.id), '{}'::jsonb)) order by h.no)
      from public.circle_harvests h where h.circle_id = c.id), '[]'::jsonb),
    'achievements', coalesce((select jsonb_object_agg(a.key, a.achieved_at) from public.circle_achievements a where a.circle_id = c.id), '{}'::jsonb)
  ) from public.circles c where c.id = p_circle
$$;

-- ----------------------------------------------------- What a player can call
create function public.circle_create(p_name text, p_display text, p_avatar int) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  circle_name text := public.circle__clean(p_name);
  who text := public.circle__clean(p_display);
  code text;
  new_id uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if circle_name = '' or who = '' then raise exception 'need_name'; end if;
  if exists (select 1 from public.circle_members where user_id = auth.uid() and left_at is null) then raise exception 'in_circle'; end if;
  for attempt in 1..8 loop
    select string_agg(substr(letters, 1 + get_byte(extensions.gen_random_bytes(1), 0) % 32, 1), '') into code from generate_series(1, 6);
    insert into public.circles (name, join_code, leader_id) values (circle_name, code, auth.uid())
    on conflict (join_code) do nothing returning id into new_id;
    exit when new_id is not null;
  end loop;
  if new_id is null then raise exception 'try_again'; end if;
  insert into public.circle_members (circle_id, user_id, display_name, avatar_id, membership_role)
  values (new_id, auth.uid(), who, case when p_avatar = 1 then 1 else 0 end, 'leader');
  return public.circle__state(new_id);
exception when unique_violation then raise exception 'in_circle';
end $$;

create function public.circle_join(p_code text, p_display text, p_avatar int) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles;
  code text := upper(regexp_replace(coalesce(p_code, ''), '[\s-]', '', 'g'));
  who text := public.circle__clean(p_display);
  here uuid;
  people int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if code !~ '^[A-HJ-NP-Z2-9]{6}$' then raise exception 'bad_code'; end if;
  if who = '' then raise exception 'need_name'; end if;
  -- The lock makes people who join at the same moment wait for each other.
  select * into c from public.circles where join_code = code for update;
  if c.id is null or c.status <> 'active' then raise exception 'not_found'; end if;
  select circle_id into here from public.circle_members where user_id = auth.uid() and left_at is null;
  if here = c.id then raise exception 'already_member'; end if;
  if here is not null then raise exception 'in_circle'; end if;
  select count(*) into people from public.circle_members where circle_id = c.id and left_at is null;
  if people >= c.max_members then raise exception 'circle_full'; end if;
  if exists (select 1 from public.circle_members where circle_id = c.id and left_at is null and lower(display_name) = lower(who)) then raise exception 'name_taken'; end if;
  insert into public.circle_members (circle_id, user_id, display_name, avatar_id)
  values (c.id, auth.uid(), who, case when p_avatar = 1 then 1 else 0 end)
  on conflict (circle_id, user_id) do update
    set left_at = null, display_name = excluded.display_name, avatar_id = excluded.avatar_id, membership_role = 'member', joined_at = now(), last_active_at = now();
  if people + 1 = c.max_members then perform public.circle__achieve(c.id, 'full-circle'); end if;
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
exception when unique_violation then raise exception 'in_circle';
end $$;

-- The last person to leave closes the Circle. A Leader who leaves hands over to the longest member.
create function public.circle_leave() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
  heir uuid;
begin
  update public.circle_members set left_at = now(), membership_role = 'member' where circle_id = c.id and user_id = auth.uid();
  select user_id into heir from public.circle_members where circle_id = c.id and left_at is null order by joined_at limit 1;
  if heir is null then
    update public.circles set status = 'closed' where id = c.id;
  elsif c.leader_id = auth.uid() then
    update public.circles set leader_id = heir where id = c.id;
    update public.circle_members set membership_role = 'leader' where circle_id = c.id and user_id = heir;
  end if;
  perform public.circle__changed(c.id);
end $$;

-- The caller's Circle, or null. Votes whose time is up are settled here.
create function public.circle_snapshot() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  here uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select circle_id into here from public.circle_members where user_id = auth.uid() and left_at is null;
  if here is null then return null; end if;
  if exists (select 1 from public.circle_harvests where circle_id = here and status = 'ready' and not leader_must_choose and closes_at <= now()) then
    perform 1 from public.circles where id = here for update;
    if public.circle__settle(here) then perform public.circle__changed(here); end if;
  end if;
  return public.circle__state(here);
end $$;

-- The player says what they finished. The database decides what it is worth, and pays it once.
create function public.circle_earn(p_activity text, p_answers int, p_request uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
  r public.circle_rewards;
  when_key text := '';
  worth int;
  people int;
  done int;
  stocked int;
begin
  select * into r from public.circle_rewards where activity = p_activity;
  if r.activity is null then raise exception 'unknown_activity'; end if;
  if p_request is null then raise exception 'need_request'; end if;
  if exists (select 1 from public.circle_activities where user_id = auth.uid() and request_id = p_request) then return public.circle__state(c.id); end if;
  worth := r.points + r.per_answer * least(greatest(coalesce(p_answers, 0), 0), r.max_answers);
  if r.repeat = 'daily' then
    when_key := to_char(now() at time zone 'utc', 'YYYY-MM-DD');
  elsif r.repeat = 'weekly' then
    select count(*) into people from public.circle_members where circle_id = c.id and left_at is null;
    select count(*) into done from public.circle_activities where user_id = auth.uid() and activity = r.activity and period like public.circle__week() || ':%';
    if done >= 4 then return public.circle__state(c.id); end if;
    when_key := public.circle__week() || ':' || (done + 1);
    worth := ceil((array[180, 330, 465, 600, 725])[people] / (people * 4.0));
  end if;
  insert into public.circle_activities (circle_id, user_id, activity, period, points, request_id)
  values (c.id, auth.uid(), r.activity, when_key, worth, p_request) on conflict do nothing;
  if not found then return public.circle__state(c.id); end if;
  update public.circle_members set individual_points = individual_points + worth, missions = missions + 1, last_active_at = now()
  where circle_id = c.id and user_id = auth.uid();
  if r.repeat = 'weekly' then
    select count(*) into stocked from public.circle_activities a join public.circle_members m on m.circle_id = a.circle_id and m.user_id = a.user_id and m.left_at is null
    where a.circle_id = c.id and a.activity = 'weekly' and a.period like public.circle__week() || ':%';
    if stocked >= people * 4 then perform public.circle__achieve(c.id, 'pantry:' || public.circle__week()); end if;
  end if;
  perform public.circle__unlock(c.id, auth.uid());
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
end $$;

create function public.circle_vote(p_harvest text, p_project text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
  h public.circle_harvests;
begin
  perform public.circle__settle(c.id);
  select * into h from public.circle_harvests where id = p_harvest and circle_id = c.id;
  if h.id is null then raise exception 'not_found'; end if;
  if h.status <> 'ready' or h.leader_must_choose then raise exception 'vote_closed'; end if;
  if not auth.uid() = any (h.voters) then raise exception 'not_a_voter'; end if;
  if p_project is null or not p_project = any (public.circle__ballot(c.id)) then raise exception 'bad_project'; end if;
  insert into public.circle_votes (harvest_id, user_id, project) values (h.id, auth.uid(), p_project) on conflict do nothing;
  if not found then raise exception 'already_voted'; end if;
  update public.circle_members set last_active_at = now() where circle_id = c.id and user_id = auth.uid();
  perform public.circle__settle(c.id);
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
end $$;

create function public.circle_decide(p_harvest text, p_project text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
  h public.circle_harvests;
begin
  if c.leader_id <> auth.uid() then raise exception 'leader_only'; end if;
  select * into h from public.circle_harvests where id = p_harvest and circle_id = c.id;
  if h.id is null then raise exception 'not_found'; end if;
  if not h.leader_must_choose then raise exception 'vote_closed'; end if;
  if p_project is null or not p_project = any (h.tied) then raise exception 'bad_project'; end if;
  perform public.circle__fund(h.id, p_project, true);
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
end $$;

-- Delivery is simulated in this build. Only the Leader can move it forward.
create function public.circle_advance(p_harvest text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
begin
  if c.leader_id <> auth.uid() then raise exception 'leader_only'; end if;
  update public.circle_harvests set
    sent_at = case when status = 'committed' then now() else sent_at end,
    confirmed_at = case when status = 'sent' then now() end,
    status = case status when 'committed' then 'sent' else 'confirmed' end
  where id = p_harvest and circle_id = c.id and status in ('committed', 'sent');
  if not found then raise exception 'not_found'; end if;
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
end $$;

create function public.circle_set_leader(p_user uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
begin
  if c.leader_id <> auth.uid() then raise exception 'leader_only'; end if;
  if not exists (select 1 from public.circle_members where circle_id = c.id and user_id = p_user and left_at is null) then raise exception 'not_found'; end if;
  update public.circles set leader_id = p_user where id = c.id;
  update public.circle_members set membership_role = case when user_id = p_user then 'leader' else 'member' end where circle_id = c.id;
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
end $$;

create function public.circle_profile(p_display text, p_avatar int) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  c public.circles := public.circle__mine();
  who text := public.circle__clean(p_display);
begin
  if who = '' then raise exception 'need_name'; end if;
  update public.circle_members set display_name = who, avatar_id = case when p_avatar = 1 then 1 else 0 end
  where circle_id = c.id and user_id = auth.uid();
  perform public.circle__changed(c.id);
  return public.circle__state(c.id);
exception when unique_violation then raise exception 'name_taken';
end $$;

-- ------------------------------------------------------------------ Security
-- Names with two underscores are internal. Only the membership check is needed by policies.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as signature, p.proname as name from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'circle\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
    if f.name not like 'circle\_\_%' or f.name = 'circle__is_member' then
      execute format('grant execute on function %s to authenticated', f.signature);
    end if;
  end loop;
end $$;

alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.circle_activities enable row level security;
alter table public.circle_harvests enable row level security;
alter table public.circle_votes enable row level security;
alter table public.circle_achievements enable row level security;
alter table public.circle_rewards enable row level security;
alter table public.circle_projects enable row level security;

revoke all on public.circles, public.circle_members, public.circle_activities, public.circle_harvests, public.circle_votes,
  public.circle_achievements, public.circle_rewards, public.circle_projects from anon, authenticated;
grant select on public.circles, public.circle_members, public.circle_activities, public.circle_harvests, public.circle_votes,
  public.circle_achievements, public.circle_rewards, public.circle_projects to authenticated;

create policy "members read their circle" on public.circles for select to authenticated using (public.circle__is_member(id));
create policy "members read members" on public.circle_members for select to authenticated using (public.circle__is_member(circle_id));
create policy "members read activities" on public.circle_activities for select to authenticated using (public.circle__is_member(circle_id));
create policy "members read harvests" on public.circle_harvests for select to authenticated using (public.circle__is_member(circle_id));
create policy "members read achievements" on public.circle_achievements for select to authenticated using (public.circle__is_member(circle_id));
-- Other people's votes stay private while a vote is open. The snapshot shows who has voted.
create policy "read own votes" on public.circle_votes for select to authenticated using (user_id = (select auth.uid()));
create policy "read rewards" on public.circle_rewards for select to authenticated using (true);
create policy "read projects" on public.circle_projects for select to authenticated using (true);

-- Private channel circle:<id>. Members may listen and show that they are online.
-- They cannot broadcast, so nobody can forge a change message.
create policy "members hear their circle" on realtime.messages for select to authenticated
  using (realtime.messages.extension in ('broadcast', 'presence') and exists (
    select 1 from public.circle_members m where m.user_id = (select auth.uid()) and m.left_at is null and 'circle:' || m.circle_id::text = (select realtime.topic())));
create policy "members show presence" on realtime.messages for insert to authenticated
  with check (realtime.messages.extension = 'presence' and exists (
    select 1 from public.circle_members m where m.user_id = (select auth.uid()) and m.left_at is null and 'circle:' || m.circle_id::text = (select realtime.topic())));

commit;
