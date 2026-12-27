alter table public.profiles add column show_views boolean not null default false;
create table public.follows (
  follower uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  followee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  primary key (follower, followee), check (follower <> followee)
);
create index follows_followee_idx on public.follows (followee);
alter table public.follows enable row level security;
revoke all on public.follows from anon, authenticated;
grant select, delete on public.follows to authenticated;
grant insert (followee), update (status) on public.follows to authenticated;
create policy "see own follows" on public.follows for select to authenticated using ((select auth.uid()) in (follower, followee));
create policy "request follow" on public.follows for insert to authenticated with check (follower = (select auth.uid()));
create policy "approve follower" on public.follows for update to authenticated using (followee = (select auth.uid())) with check (followee = (select auth.uid()) and status = 'accepted');
create policy "remove follow" on public.follows for delete to authenticated using ((select auth.uid()) in (follower, followee));
create function public.set_follow_status() returns trigger language plpgsql set search_path = '' as $$
begin
  new.status := case when (select is_private from public.profiles where id = new.followee) = false then 'accepted' else 'pending' end;
  return new;
end $$;
create trigger follows_status before insert on public.follows for each row execute function public.set_follow_status();
drop policy "see visible posts" on public.posts;
create policy "see visible posts" on public.posts for select to authenticated using (
  owner = (select auth.uid())
  or exists (select 1 from public.profiles p where p.id = owner and p.is_private = false)
  or exists (select 1 from public.follows f where f.followee = owner and f.follower = (select auth.uid()) and f.status = 'accepted'));
create table public.profile_views (
  viewer uuid not null references public.profiles(id) on delete cascade,
  viewed uuid not null references public.profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (viewed, viewer)
);
create index profile_views_viewer_idx on public.profile_views (viewer);
alter table public.profile_views enable row level security;
revoke all on public.profile_views from anon, authenticated;
grant select on public.profile_views to authenticated;
create policy "see my viewers" on public.profile_views for select to authenticated using (
  viewed = (select auth.uid()) and viewed_at > now() - interval '30 days'
  and exists (select 1 from public.profiles p where p.id = viewer and p.show_views)
  and exists (select 1 from public.profiles p where p.id = viewed and p.show_views));
create function public.record_view(target uuid) returns void language sql security definer set search_path = '' as $$
  insert into public.profile_views (viewer, viewed)
  select id, target from public.profiles where id = auth.uid() and show_views and id <> target
  on conflict (viewed, viewer) do update set viewed_at = now();
$$;
revoke execute on function public.record_view(uuid) from public, anon;
grant execute on function public.record_view(uuid) to authenticated;
