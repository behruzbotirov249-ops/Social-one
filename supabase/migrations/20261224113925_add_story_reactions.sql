create table public.story_reactions (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('❤️','😂','😮','😢','🔥','👏')),
  primary key (post_id, user_id)
);
create index story_reactions_user_idx on public.story_reactions (user_id);
alter table public.story_reactions enable row level security;
revoke all on public.story_reactions from anon, authenticated;
grant select, delete on public.story_reactions to authenticated;
grant insert (post_id, emoji) on public.story_reactions to authenticated;
create policy "see own or received reactions" on public.story_reactions for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.posts p where p.id = post_id and p.owner = (select auth.uid())));
create policy "react to visible story" on public.story_reactions for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id and p.is_story and p.owner <> (select auth.uid())));
create policy "remove own reaction" on public.story_reactions for delete to authenticated using (user_id = (select auth.uid()));
