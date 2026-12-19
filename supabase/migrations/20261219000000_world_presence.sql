-- Rawiya shared world (Al-Jar): allows Circle members to join a private realtime channel
-- for their circle + world. Movement uses broadcast/presence only (no DB writes).
-- Run after 20261217000000_online_circles.sql. Safe to run once.

begin;

-- Members may listen to their Circle's world channels (broadcast + presence).
create policy "members hear their world" on realtime.messages for select to authenticated
  using (realtime.messages.extension in ('broadcast', 'presence') and exists (
    select 1 from public.circle_members m
    where m.user_id = (select auth.uid()) and m.left_at is null
      and (select realtime.topic()) like ('world:' || m.circle_id::text || ':%')));

-- Members may announce presence and send movement broadcasts on their own world channel.
create policy "members share world state" on realtime.messages for insert to authenticated
  with check (realtime.messages.extension in ('broadcast', 'presence') and exists (
    select 1 from public.circle_members m
    where m.user_id = (select auth.uid()) and m.left_at is null
      and (select realtime.topic()) like ('world:' || m.circle_id::text || ':%')));

commit;
