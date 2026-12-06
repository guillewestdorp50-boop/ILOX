create table if not exists public.westvill_app_release (
  id integer primary key check (id = 1),
  version text not null,
  release_notes text,
  published_at timestamptz,
  published_by uuid references auth.users(id)
);

insert into public.westvill_app_release (id, version, release_notes, published_at)
values (1, '1.1.7-build20', 'Versión estable actual', null)
on conflict (id) do nothing;

alter table public.westvill_app_release enable row level security;
revoke all on public.westvill_app_release from anon;
revoke insert, update, delete on public.westvill_app_release from authenticated;
grant select on public.westvill_app_release to authenticated;

drop policy if exists "Authenticated users can read app release" on public.westvill_app_release;
create policy "Authenticated users can read app release"
on public.westvill_app_release for select to authenticated
using (true);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'westvill_app_release'
  ) then
    alter publication supabase_realtime add table public.westvill_app_release;
  end if;
end $$;
