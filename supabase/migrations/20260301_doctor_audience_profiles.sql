alter table public.profiles
  add column if not exists doctor_audience text;

alter table public.profiles
  alter column doctor_audience set default 'both';

alter table public.profiles
  drop constraint if exists profiles_doctor_audience_check,
  add constraint profiles_doctor_audience_check
    check (doctor_audience is null or doctor_audience in ('baby', 'elder', 'both'));

-- Backfill existing doctors with an audience inferred from specialization/tags when possible.
update public.profiles
set doctor_audience = case
  when doctor_audience in ('baby', 'elder', 'both') then doctor_audience
  when lower(coalesce(doctor_specialization, '') || ' ' || array_to_string(coalesce(doctor_tags, '{}'::text[]), ' ')) similar to '%(pediatric|paediatric|newborn|neonat|infant|child|baby|lactation|nicu)%'
    then 'baby'
  when lower(coalesce(doctor_specialization, '') || ' ' || array_to_string(coalesce(doctor_tags, '{}'::text[]), ' ')) similar to '%(geriat|elder|senior|aging|cardio|rheumat|dementia|alzheimer|mobility|chronic)%'
    then 'elder'
  else 'both'
end
where role = 'doctor';

create index if not exists profiles_role_doctor_audience_idx
  on public.profiles (role, doctor_audience);
