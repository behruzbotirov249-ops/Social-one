create table public.reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('user','post','thread')),
  reason text not null check (reason in ('spam','abuse','unsafe')),
  reporter uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reported uuid not null references public.profiles(id) on delete cascade,
  content_id bigint,
  reporter_name text,
  reported_name text,
  check (reporter <> reported)
);
create unique index reports_once on public.reports (reporter, reported, kind, coalesce(content_id, 0));
create index reports_reported_idx on public.reports (reported);
create function public.name_report() returns trigger language plpgsql set search_path = '' as $$
begin
  new.reporter_name := (select username from public.profiles where id = new.reporter);
  new.reported_name := (select username from public.profiles where id = new.reported);
  return new;
end $$;
create trigger reports_names before insert on public.reports for each row execute function public.name_report();
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant insert (kind, reason, reported, content_id) on public.reports to authenticated;
create policy "file a report" on public.reports for insert to authenticated with check (
  reporter = (select auth.uid()) and (
    (kind = 'user' and content_id is null)
    or (kind = 'post' and exists (select 1 from public.posts p where p.id = content_id and p.owner = reported))
    or (kind = 'thread' and exists (select 1 from public.notes n where n.id = content_id and n.owner = reported))));
