create table public.family_shares (
  owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  viewer uuid not null references public.profiles(id) on delete cascade,
  primary key (owner, viewer), check (owner <> viewer)
);
create index family_shares_viewer_idx on public.family_shares (viewer);
create table public.locations (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  updated_at timestamptz not null default now()
);
alter table public.family_shares enable row level security;
alter table public.locations enable row level security;
revoke all on public.family_shares, public.locations from anon, authenticated;
grant select, delete on public.family_shares to authenticated;
grant insert (viewer) on public.family_shares to authenticated;
grant select, insert, update, delete on public.locations to authenticated;
create policy "see my shares" on public.family_shares for select to authenticated using ((select auth.uid()) in (owner, viewer));
create policy "share my location" on public.family_shares for insert to authenticated with check (owner = (select auth.uid()) and not public.is_blocked(viewer));
create policy "end a share" on public.family_shares for delete to authenticated using ((select auth.uid()) in (owner, viewer));
create policy "see permitted locations" on public.locations for select to authenticated using (
  user_id = (select auth.uid()) or (updated_at > now() - interval '24 hours' and not public.is_blocked(user_id)
  and exists (select 1 from public.family_shares s where s.owner = user_id and s.viewer = (select auth.uid()))));
create policy "add my location" on public.locations for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update my location" on public.locations for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete my location" on public.locations for delete to authenticated using (user_id = (select auth.uid()));
