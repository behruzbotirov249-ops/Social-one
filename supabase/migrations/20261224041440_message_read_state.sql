alter table public.messages add column read_at timestamptz;
update public.messages set read_at = now();
grant update (read_at) on public.messages to authenticated;
create policy "recipient marks read" on public.messages for update to authenticated using (recipient = (select auth.uid())) with check (recipient = (select auth.uid()));
create index messages_unread_idx on public.messages (recipient) where read_at is null;
