alter table public.user_babies
  add column if not exists created_at timestamptz not null default timezone('utc', now());

alter table public.user_elders
  add column if not exists created_at timestamptz not null default timezone('utc', now());

create unique index if not exists user_babies_user_baby_uidx
  on public.user_babies (user_id, baby_id);

create unique index if not exists user_elders_user_elder_uidx
  on public.user_elders (user_id, elder_id);

do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('link_baby_by_code', 'link_elder_by_code')
  loop
    execute format('drop function if exists %s;', fn.signature);
  end loop;
end
$$;

create function public.link_baby_by_code(code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text := upper(regexp_replace(trim(coalesce(code, '')), '[^A-Za-z0-9]', '', 'g'));
  v_baby_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if v_code = '' then
    raise exception 'Patient code is required';
  end if;

  select b.id
    into v_baby_id
  from public.babies b
  where upper(regexp_replace(coalesce(b.patient_code, ''), '[^A-Za-z0-9]', '', 'g')) = v_code
  limit 1;

  if v_baby_id is null then
    raise exception 'Baby code not found';
  end if;

  insert into public.user_babies (user_id, baby_id)
  values (v_user_id, v_baby_id)
  on conflict (user_id, baby_id) do nothing;

  return json_build_object('ok', true, 'baby_id', v_baby_id);
end;
$$;

create function public.link_elder_by_code(code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text := upper(regexp_replace(trim(coalesce(code, '')), '[^A-Za-z0-9]', '', 'g'));
  v_elder_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if v_code = '' then
    raise exception 'Patient code is required';
  end if;

  select e.id
    into v_elder_id
  from public.elders e
  where upper(regexp_replace(coalesce(e.patient_code, ''), '[^A-Za-z0-9]', '', 'g')) = v_code
  limit 1;

  if v_elder_id is null then
    raise exception 'Elder code not found';
  end if;

  insert into public.user_elders (user_id, elder_id)
  values (v_user_id, v_elder_id)
  on conflict (user_id, elder_id) do nothing;

  return json_build_object('ok', true, 'elder_id', v_elder_id);
end;
$$;

grant execute on function public.link_baby_by_code(text) to authenticated;
grant execute on function public.link_elder_by_code(text) to authenticated;
