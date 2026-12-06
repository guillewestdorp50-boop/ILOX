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

create or replace function public.publish_westvill_app_release(p_version text, p_release_notes text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  actor_role text;
  clean_notes text := left(trim(coalesce(p_release_notes, '')), 240);
begin
  if auth.uid() is null then
    return jsonb_build_object('error', 'Sesión requerida.');
  end if;

  select role into actor_role
  from public.westvill_profiles
  where id = auth.uid();

  if actor_role is distinct from 'admin' then
    return jsonb_build_object('error', 'Solo administración puede publicar actualizaciones.');
  end if;

  if coalesce(p_version, '') !~ '^1\.1\.[0-9]+-build[0-9]+
    return jsonb_build_object('error', 'Versión o descripción inválida.');
  end if;

  insert into public.westvill_app_release (id, version, release_notes, published_at, published_by)
  values (1, p_version, clean_notes, now(), auth.uid())
  on conflict (id) do update
    set version = excluded.version,
        release_notes = excluded.release_notes,
        published_at = excluded.published_at,
        published_by = excluded.published_by;

  return jsonb_build_object('ok', true, 'version', p_version, 'release_notes', clean_notes);
end;
$$;

revoke all on function public.publish_westvill_app_release(text, text) from public;
grant execute on function public.publish_westvill_app_release(text, text) to authenticated;
 or clean_notes = '' then
    return jsonb_build_object('error', 'Versión o descripción inválida.');
  end if;

  insert into public.westvill_app_release (id, version, release_notes, published_at, published_by)
  values (1, p_version, clean_notes, now(), auth.uid())
  on conflict (id) do update
    set version = excluded.version,
        release_notes = excluded.release_notes,
        published_at = excluded.published_at,
        published_by = excluded.published_by;

  return jsonb_build_object('ok', true, 'version', p_version, 'release_notes', clean_notes);
end;
$$;

revoke all on function public.publish_westvill_app_release(text, text) from public;
grant execute on function public.publish_westvill_app_release(text, text) to authenticated;
