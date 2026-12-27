alter table public.messages add column media_path text, add column media_type text check (media_type in ('audio','video')),
  add constraint media_in_own_folder check (media_path is null or starts_with(media_path, sender::text || '/' || recipient::text || '/'));
grant insert (media_path, media_type) on public.messages to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('chat','chat',false,52428800,array['audio/*','video/*']);
create policy "upload own chat media" on storage.objects for insert to authenticated with check (bucket_id = 'chat' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "read my chat media" on storage.objects for select to authenticated using (bucket_id = 'chat' and ((storage.foldername(name))[1] = (select auth.uid())::text or exists (select 1 from public.messages m where m.media_path = storage.objects.name)));
create policy "delete own chat media" on storage.objects for delete to authenticated using (bucket_id = 'chat' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy "react to visible story" on public.story_reactions;
create policy "react to visible story" on public.story_reactions for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id and p.is_story));
