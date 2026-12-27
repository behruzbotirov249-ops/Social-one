alter table public.profiles add column is_private boolean;
create table public.posts (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  path text not null unique,
  is_video boolean not null,
  created_at timestamptz not null default now(),
  check (starts_with(path, owner::text || '/'))
);
create table public.likes (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);
create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index posts_owner_idx on public.posts (owner);
create index likes_user_idx on public.likes (user_id);
create index comments_post_idx on public.comments (post_id);
create index comments_user_idx on public.comments (user_id);
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
revoke all on public.posts, public.likes, public.comments from anon, authenticated;
grant select, delete on public.posts, public.likes, public.comments to authenticated;
grant insert (path, is_video) on public.posts to authenticated;
grant insert (post_id) on public.likes to authenticated;
grant insert (post_id, body) on public.comments to authenticated;
create policy "see visible posts" on public.posts for select to authenticated using (owner = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = owner and p.is_private = false));
create policy "add own post" on public.posts for insert to authenticated with check (owner = (select auth.uid()));
create policy "delete own post" on public.posts for delete to authenticated using (owner = (select auth.uid()));
create policy "see likes" on public.likes for select to authenticated using (exists (select 1 from public.posts p where p.id = post_id));
create policy "like visible post" on public.likes for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));
create policy "unlike" on public.likes for delete to authenticated using (user_id = (select auth.uid()));
create policy "see comments" on public.comments for select to authenticated using (exists (select 1 from public.posts p where p.id = post_id));
create policy "comment on visible post" on public.comments for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));
create policy "delete own comment" on public.comments for delete to authenticated using (user_id = (select auth.uid()));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('posts', 'posts', false, 52428800, array['image/*','video/*']);
create policy "upload own media" on storage.objects for insert to authenticated with check (bucket_id = 'posts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "read visible media" on storage.objects for select to authenticated using (bucket_id = 'posts' and ((storage.foldername(name))[1] = (select auth.uid())::text or exists (select 1 from public.posts p where p.path = storage.objects.name)));
create policy "delete own media" on storage.objects for delete to authenticated using (bucket_id = 'posts' and (storage.foldername(name))[1] = (select auth.uid())::text);
