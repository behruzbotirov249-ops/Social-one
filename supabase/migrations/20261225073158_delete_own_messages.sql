grant delete on public.messages to authenticated;
create policy "delete own message" on public.messages for delete to authenticated using (sender = (select auth.uid()));
