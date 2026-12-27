drop policy "read own profile" on public.profiles;
create policy "signed in users read profiles" on public.profiles for select to authenticated using (true);
create table public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (sender <> recipient)
);
create index messages_sender_idx on public.messages (sender, id desc);
create index messages_recipient_idx on public.messages (recipient, id desc);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (recipient, body) on public.messages to authenticated;
create policy "read own messages" on public.messages for select to authenticated using ((select auth.uid()) in (sender, recipient));
create policy "send as self" on public.messages for insert to authenticated with check ((select auth.uid()) = sender);
alter publication supabase_realtime add table public.messages;
