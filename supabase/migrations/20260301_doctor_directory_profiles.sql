alter table public.profiles
  add column if not exists doctor_rating numeric(2, 1),
  add column if not exists doctor_years_experience integer,
  add column if not exists doctor_response_rate integer,
  add column if not exists doctor_bio text,
  add column if not exists doctor_tags text[],
  add column if not exists doctor_availability_label text;

alter table public.profiles
  alter column doctor_rating set default 4.8,
  alter column doctor_years_experience set default 5,
  alter column doctor_response_rate set default 90,
  alter column doctor_tags set default '{}'::text[],
  alter column doctor_availability_label set default 'Available for consultation';

alter table public.profiles
  drop constraint if exists profiles_doctor_rating_check,
  add constraint profiles_doctor_rating_check
    check (doctor_rating is null or (doctor_rating >= 0 and doctor_rating <= 5));

alter table public.profiles
  drop constraint if exists profiles_doctor_years_experience_check,
  add constraint profiles_doctor_years_experience_check
    check (doctor_years_experience is null or doctor_years_experience >= 0);

alter table public.profiles
  drop constraint if exists profiles_doctor_response_rate_check,
  add constraint profiles_doctor_response_rate_check
    check (doctor_response_rate is null or (doctor_response_rate >= 0 and doctor_response_rate <= 100));

create index if not exists profiles_role_specialization_idx
  on public.profiles (role, doctor_specialization);

update public.profiles
set
  doctor_rating = coalesce(doctor_rating, 4.8),
  doctor_years_experience = coalesce(doctor_years_experience, 5),
  doctor_response_rate = coalesce(doctor_response_rate, 90),
  doctor_tags = coalesce(doctor_tags, '{}'::text[]),
  doctor_availability_label = coalesce(doctor_availability_label, 'Available for consultation')
where role = 'doctor';

drop policy if exists "Doctor profiles are viewable by everyone" on public.profiles;
create policy "Doctor profiles are viewable by everyone"
on public.profiles
for select
to anon, authenticated
using (role = 'doctor');
