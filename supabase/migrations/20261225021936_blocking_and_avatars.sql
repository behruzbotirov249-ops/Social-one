create table public.blocks (
  blocker uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  primary key (blocker, blocked), check (blocker <> blocked)
);
create index blocks_blocked_idx on public.blocks (blocked);
alter table public.blocks enable row level security;
revoke all on public.blocks from anon, authenticated;
grant select, delete on public.blocks to authenticated;
grant insert (blocked) on public.blocks to authenticated;
create policy "see own blocks" on public.blocks for select to authenticated using (blocker = (select auth.uid()));
create policy "block" on public.blocks for insert to authenticated with check (blocker = (select auth.uid()));
create policy "unblock" on public.blocks for delete to authenticated using (blocker = (select auth.uid()));
create function public.is_blocked(other uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks where (blocker = auth.uid() and blocked = other) or (blocker = other and blocked = auth.uid()));
$$;
revoke execute on function public.is_blocked(uuid) from public, anon;
grant execute on function public.is_blocked(uuid) to authenticated;
create policy "hide blocked posts" on public.posts as restrictive for select to authenticated using (not public.is_blocked(owner));
create policy "hide blocked notes" on public.notes as restrictive for select to authenticated using (not public.is_blocked(owner));
create policy "hide blocked comments" on public.comments as restrictive for select to authenticated using (not public.is_blocked(user_id));
create policy "hide blocked replies" on public.note_replies as restrictive for select to authenticated using (not public.is_blocked(user_id));
create policy "no messages when blocked" on public.messages as restrictive for insert to authenticated with check (not public.is_blocked(recipient));
create policy "no follows when blocked" on public.follows as restrictive for insert to authenticated with check (not public.is_blocked(followee));
alter table public.profiles add column avatar_path text check (starts_with(avatar_path, id::text || '/'));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('avatars','avatars',true,5242880,array['image/*']);
create policy "upload own avatar" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "see own avatar files" on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own avatar" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
