create table public.notes (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create table public.note_replies (
  id bigint generated always as identity primary key,
  note_id bigint not null references public.notes(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index notes_owner_idx on public.notes (owner);
create index note_replies_note_idx on public.note_replies (note_id);
create index note_replies_user_idx on public.note_replies (user_id);
alter table public.notes enable row level security;
alter table public.note_replies enable row level security;
revoke all on public.notes, public.note_replies from anon, authenticated;
grant select, delete on public.notes, public.note_replies to authenticated;
grant insert (body) on public.notes to authenticated;
grant insert (note_id, body) on public.note_replies to authenticated;
create policy "see visible notes" on public.notes for select to authenticated using (
  owner = (select auth.uid())
  or exists (select 1 from public.profiles p where p.id = owner and p.is_private = false)
  or exists (select 1 from public.follows f where f.followee = owner and f.follower = (select auth.uid()) and f.status = 'accepted'));
create policy "write own note" on public.notes for insert to authenticated with check (owner = (select auth.uid()));
create policy "delete own note" on public.notes for delete to authenticated using (owner = (select auth.uid()));
create policy "see replies" on public.note_replies for select to authenticated using (exists (select 1 from public.notes n where n.id = note_id));
create policy "reply to visible note" on public.note_replies for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.notes n where n.id = note_id));
create policy "delete own reply" on public.note_replies for delete to authenticated using (user_id = (select auth.uid()));
