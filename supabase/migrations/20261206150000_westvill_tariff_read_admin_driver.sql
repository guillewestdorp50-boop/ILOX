-- Restrict tariff configuration reads to administration and drivers.
-- The calculator remains unchanged; passengers no longer have table access.
drop policy if exists westvill_tariff_read_admin_passenger on public.westvill_tariff_config;

create policy westvill_tariff_read_admin_driver
on public.westvill_tariff_config
for select
to authenticated
using (
  exists (
    select 1
    from public.westvill_profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin', 'conductor')
  )
);
