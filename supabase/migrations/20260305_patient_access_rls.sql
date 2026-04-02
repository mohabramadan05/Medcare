-- Rebuild patient access RLS so authenticated users can:
-- 1) create patient rows,
-- 2) link patients to their own account,
-- 3) read/update rows they created or linked.

do $$
declare
  p record;
begin
  for p in
    select policyname, schemaname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'babies',
        'elders',
        'user_babies',
        'user_elders',
        'baby_alerts',
        'baby_growth',
        'baby_medicines',
        'baby_parents',
        'baby_routine',
        'baby_vaccinations',
        'elder_alerts',
        'elder_health_records',
        'elder_medical_info',
        'elder_medications',
        'elder_safety_info',
        'elder_vitals',
        'appointments'
      )
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      p.policyname,
      p.schemaname,
      p.tablename
    );
  end loop;
end
$$;

create or replace function public.can_access_baby(p_baby_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      exists (
        select 1
        from public.babies b
        where b.id = p_baby_id
          and b.created_by = auth.uid()
      )
      or exists (
        select 1
        from public.user_babies ub
        where ub.baby_id = p_baby_id
          and ub.user_id = auth.uid()
      )
    );
$$;

create or replace function public.can_access_elder(p_elder_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      exists (
        select 1
        from public.elders e
        where e.id = p_elder_id
          and e.created_by = auth.uid()
      )
      or exists (
        select 1
        from public.user_elders ue
        where ue.elder_id = p_elder_id
          and ue.user_id = auth.uid()
      )
    );
$$;

create or replace function public.set_patient_created_by()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null then
    new.created_by := auth.uid();
  end if;

  return new;
end;
$$;

drop trigger if exists set_babies_created_by on public.babies;
create trigger set_babies_created_by
before insert on public.babies
for each row
execute function public.set_patient_created_by();

drop trigger if exists set_elders_created_by on public.elders;
create trigger set_elders_created_by
before insert on public.elders
for each row
execute function public.set_patient_created_by();

grant execute on function public.can_access_baby(uuid) to authenticated;
grant execute on function public.can_access_elder(uuid) to authenticated;

alter table public.babies enable row level security;
alter table public.elders enable row level security;
alter table public.user_babies enable row level security;
alter table public.user_elders enable row level security;
alter table public.baby_alerts enable row level security;
alter table public.baby_growth enable row level security;
alter table public.baby_medicines enable row level security;
alter table public.baby_parents enable row level security;
alter table public.baby_routine enable row level security;
alter table public.baby_vaccinations enable row level security;
alter table public.elder_alerts enable row level security;
alter table public.elder_health_records enable row level security;
alter table public.elder_medical_info enable row level security;
alter table public.elder_medications enable row level security;
alter table public.elder_safety_info enable row level security;
alter table public.elder_vitals enable row level security;
alter table public.appointments enable row level security;

create policy "Babies can be viewed by creator or linked users"
on public.babies
for select
to authenticated
using (public.can_access_baby(id));

create policy "Authenticated users can create babies"
on public.babies
for insert
to authenticated
with check (
  auth.uid() is not null
);

create policy "Babies can be updated by creator or linked users"
on public.babies
for update
to authenticated
using (public.can_access_baby(id))
with check (public.can_access_baby(id));

create policy "Babies can be deleted by creator"
on public.babies
for delete
to authenticated
using (created_by = auth.uid());

create policy "Elders can be viewed by creator or linked users"
on public.elders
for select
to authenticated
using (public.can_access_elder(id));

create policy "Authenticated users can create elders"
on public.elders
for insert
to authenticated
with check (
  auth.uid() is not null
);

create policy "Elders can be updated by creator or linked users"
on public.elders
for update
to authenticated
using (public.can_access_elder(id))
with check (public.can_access_elder(id));

create policy "Elders can be deleted by creator"
on public.elders
for delete
to authenticated
using (created_by = auth.uid());

create policy "Users can view their baby links"
on public.user_babies
for select
to authenticated
using (user_id = auth.uid());

create policy "Users can create their baby links"
on public.user_babies
for insert
to authenticated
with check (user_id = auth.uid());

create policy "Users can update their baby links"
on public.user_babies
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete their baby links"
on public.user_babies
for delete
to authenticated
using (user_id = auth.uid());

create policy "Users can view their elder links"
on public.user_elders
for select
to authenticated
using (user_id = auth.uid());

create policy "Users can create their elder links"
on public.user_elders
for insert
to authenticated
with check (user_id = auth.uid());

create policy "Users can update their elder links"
on public.user_elders
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete their elder links"
on public.user_elders
for delete
to authenticated
using (user_id = auth.uid());

create policy "read baby alerts if can access baby"
on public.baby_alerts
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby alerts if can access baby"
on public.baby_alerts
for insert
to authenticated
with check (
  public.can_access_baby(baby_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update baby alerts if can access baby"
on public.baby_alerts
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (public.can_access_baby(baby_id));

create policy "delete baby alerts if can access baby"
on public.baby_alerts
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read baby growth if can access baby"
on public.baby_growth
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby growth if can access baby"
on public.baby_growth
for insert
to authenticated
with check (
  public.can_access_baby(baby_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update baby growth if can access baby"
on public.baby_growth
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (public.can_access_baby(baby_id));

create policy "delete baby growth if can access baby"
on public.baby_growth
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read baby medicines if can access baby"
on public.baby_medicines
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby medicines if can access baby"
on public.baby_medicines
for insert
to authenticated
with check (public.can_access_baby(baby_id));

create policy "update baby medicines if can access baby"
on public.baby_medicines
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (public.can_access_baby(baby_id));

create policy "delete baby medicines if can access baby"
on public.baby_medicines
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read baby parents if can access baby"
on public.baby_parents
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby parents if can access baby"
on public.baby_parents
for insert
to authenticated
with check (
  public.can_access_baby(baby_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "update baby parents if can access baby"
on public.baby_parents
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (
  public.can_access_baby(baby_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "delete baby parents if can access baby"
on public.baby_parents
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read baby routine if can access baby"
on public.baby_routine
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby routine if can access baby"
on public.baby_routine
for insert
to authenticated
with check (
  public.can_access_baby(baby_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update baby routine if can access baby"
on public.baby_routine
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (public.can_access_baby(baby_id));

create policy "delete baby routine if can access baby"
on public.baby_routine
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read baby vaccinations if can access baby"
on public.baby_vaccinations
for select
to authenticated
using (public.can_access_baby(baby_id));

create policy "insert baby vaccinations if can access baby"
on public.baby_vaccinations
for insert
to authenticated
with check (
  public.can_access_baby(baby_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update baby vaccinations if can access baby"
on public.baby_vaccinations
for update
to authenticated
using (public.can_access_baby(baby_id))
with check (public.can_access_baby(baby_id));

create policy "delete baby vaccinations if can access baby"
on public.baby_vaccinations
for delete
to authenticated
using (public.can_access_baby(baby_id));

create policy "read elder alerts if can access elder"
on public.elder_alerts
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder alerts if can access elder"
on public.elder_alerts
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update elder alerts if can access elder"
on public.elder_alerts
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (public.can_access_elder(elder_id));

create policy "delete elder alerts if can access elder"
on public.elder_alerts
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read elder health records if can access elder"
on public.elder_health_records
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder health records if can access elder"
on public.elder_health_records
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update elder health records if can access elder"
on public.elder_health_records
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (public.can_access_elder(elder_id));

create policy "delete elder health records if can access elder"
on public.elder_health_records
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read elder medical info if can access elder"
on public.elder_medical_info
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder medical info if can access elder"
on public.elder_medical_info
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "update elder medical info if can access elder"
on public.elder_medical_info
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (
  public.can_access_elder(elder_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "delete elder medical info if can access elder"
on public.elder_medical_info
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read elder medications if can access elder"
on public.elder_medications
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder medications if can access elder"
on public.elder_medications
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update elder medications if can access elder"
on public.elder_medications
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (public.can_access_elder(elder_id));

create policy "delete elder medications if can access elder"
on public.elder_medications
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read elder safety info if can access elder"
on public.elder_safety_info
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder safety info if can access elder"
on public.elder_safety_info
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "update elder safety info if can access elder"
on public.elder_safety_info
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (
  public.can_access_elder(elder_id)
  and (updated_by is null or updated_by = auth.uid())
);

create policy "delete elder safety info if can access elder"
on public.elder_safety_info
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read elder vitals if can access elder"
on public.elder_vitals
for select
to authenticated
using (public.can_access_elder(elder_id));

create policy "insert elder vitals if can access elder"
on public.elder_vitals
for insert
to authenticated
with check (
  public.can_access_elder(elder_id)
  and (created_by is null or created_by = auth.uid())
);

create policy "update elder vitals if can access elder"
on public.elder_vitals
for update
to authenticated
using (public.can_access_elder(elder_id))
with check (public.can_access_elder(elder_id));

create policy "delete elder vitals if can access elder"
on public.elder_vitals
for delete
to authenticated
using (public.can_access_elder(elder_id));

create policy "read appointments if can access patient"
on public.appointments
for select
to authenticated
using (
  (
    patient_type = 'baby'
    and baby_id is not null
    and public.can_access_baby(baby_id)
  )
  or (
    patient_type = 'elder'
    and elder_id is not null
    and public.can_access_elder(elder_id)
  )
);

create policy "insert appointments if can access patient"
on public.appointments
for insert
to authenticated
with check (
  (
    (
      patient_type = 'baby'
      and baby_id is not null
      and public.can_access_baby(baby_id)
    )
    or (
      patient_type = 'elder'
      and elder_id is not null
      and public.can_access_elder(elder_id)
    )
  )
  and (created_by is null or created_by = auth.uid())
);

create policy "update appointments if can access patient"
on public.appointments
for update
to authenticated
using (
  (
    patient_type = 'baby'
    and baby_id is not null
    and public.can_access_baby(baby_id)
  )
  or (
    patient_type = 'elder'
    and elder_id is not null
    and public.can_access_elder(elder_id)
  )
)
with check (
  (
    patient_type = 'baby'
    and baby_id is not null
    and public.can_access_baby(baby_id)
  )
  or (
    patient_type = 'elder'
    and elder_id is not null
    and public.can_access_elder(elder_id)
  )
);

create policy "delete appointments if can access patient"
on public.appointments
for delete
to authenticated
using (
  (
    patient_type = 'baby'
    and baby_id is not null
    and public.can_access_baby(baby_id)
  )
  or (
    patient_type = 'elder'
    and elder_id is not null
    and public.can_access_elder(elder_id)
  )
);
