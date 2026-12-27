alter table public.posts add column is_story boolean not null default false;
grant insert (is_story) on public.posts to authenticated;
drop policy "see visible posts" on public.posts;
create policy "see visible posts" on public.posts for select to authenticated using (
  owner = (select auth.uid())
  or ((not is_story or created_at > now() - interval '24 hours') and (
    exists (select 1 from public.profiles p where p.id = owner and p.is_private = false)
    or exists (select 1 from public.follows f where f.followee = owner and f.follower = (select auth.uid()) and f.status = 'accepted'))));
