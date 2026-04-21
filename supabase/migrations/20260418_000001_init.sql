create extension if not exists "pgcrypto";
create extension if not exists "citext";

create table if not exists public.roles (
  key text primary key,
  label text not null
);

insert into public.roles (key, label)
values
  ('admin', 'Yönetici'),
  ('teacher', 'Öğretmen'),
  ('parent', 'Veli')
on conflict (key) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role_key text not null references public.roles (key),
  full_name text not null,
  email citext not null unique,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.parents (
  id uuid primary key references public.profiles (id) on delete cascade,
  emergency_contact_name text,
  emergency_contact_phone text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.teachers (
  id uuid primary key references public.profiles (id) on delete cascade,
  branch text,
  hired_at date,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.classrooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age_group text not null,
  capacity integer not null default 0 check (capacity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.teacher_classrooms (
  teacher_id uuid not null references public.teachers (id) on delete cascade,
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (teacher_id, classroom_id)
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  birth_date date not null,
  primary_classroom_id uuid references public.classrooms (id),
  allergy_notes text,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.student_parents (
  student_id uuid not null references public.students (id) on delete cascade,
  parent_id uuid not null references public.parents (id) on delete cascade,
  relationship text not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (student_id, parent_id)
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  start_date date not null,
  end_date date,
  status text not null default 'active' check (status in ('active', 'inactive', 'graduated')),
  created_at timestamptz not null default timezone('utc', now()),
  unique (student_id, classroom_id, start_date)
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('present', 'absent', 'late')),
  note text,
  recorded_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, attendance_date)
);

create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  log_date date not null,
  meal_status text not null check (meal_status in ('ate_all', 'ate_some', 'did_not_eat')),
  sleep_status text not null check (sleep_status in ('slept', 'did_not_sleep')),
  toilet_note text,
  teacher_note text,
  recorded_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, log_date)
);

create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  meal_type text not null check (meal_type in ('morning_snack', 'lunch', 'afternoon_snack')),
  allergen_note text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.menu_plans (
  id uuid primary key default gen_random_uuid(),
  service_date date not null unique,
  morning_meal_id uuid references public.meals (id),
  lunch_meal_id uuid references public.meals (id),
  afternoon_meal_id uuid references public.meals (id),
  note text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  audience_scope text not null check (audience_scope in ('all', 'parents', 'teachers', 'classroom')),
  classroom_id uuid references public.classrooms (id),
  created_by uuid references public.profiles (id),
  published_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  student_id uuid references public.students (id),
  parent_id uuid not null references public.parents (id),
  teacher_id uuid not null references public.teachers (id),
  last_message_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  classroom_id uuid references public.classrooms (id),
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  month_label text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date not null,
  status text not null check (status in ('paid', 'partial', 'overdue', 'pending')),
  note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  amount numeric(12, 2) not null check (amount >= 0),
  paid_at timestamptz not null,
  method text not null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  parent_id uuid not null references public.parents (id) on delete cascade,
  consent_type text not null check (consent_type in ('media', 'data_processing', 'emergency_contact')),
  granted boolean not null default false,
  granted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (student_id, parent_id, consent_type)
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  uploaded_by uuid not null references public.profiles (id),
  storage_path text not null unique,
  caption text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  token text not null,
  platform text not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (profile_id, token)
);

create or replace view public.users as
select
  p.id,
  p.full_name,
  p.email,
  p.phone,
  p.role_key,
  p.is_active,
  p.created_at
from public.profiles p;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger set_classrooms_updated_at before update on public.classrooms for each row execute procedure public.set_updated_at();
create trigger set_students_updated_at before update on public.students for each row execute procedure public.set_updated_at();
create trigger set_attendance_updated_at before update on public.attendance for each row execute procedure public.set_updated_at();
create trigger set_daily_logs_updated_at before update on public.daily_logs for each row execute procedure public.set_updated_at();
create trigger set_invoices_updated_at before update on public.invoices for each row execute procedure public.set_updated_at();

create or replace function public.current_role_key()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role_key from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role_key() = 'admin', false);
$$;

create or replace function public.has_classroom_access(target_classroom_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin()
    or exists (
      select 1
      from public.teacher_classrooms tc
      where tc.teacher_id = auth.uid()
        and tc.classroom_id = target_classroom_id
    )
    or exists (
      select 1
      from public.student_parents sp
      join public.students s on s.id = sp.student_id
      where sp.parent_id = auth.uid()
        and s.primary_classroom_id = target_classroom_id
    );
$$;

create or replace function public.has_student_access(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin()
    or exists (
      select 1
      from public.student_parents sp
      where sp.parent_id = auth.uid()
        and sp.student_id = target_student_id
    )
    or exists (
      select 1
      from public.students s
      join public.teacher_classrooms tc on tc.classroom_id = s.primary_classroom_id
      where s.id = target_student_id
        and tc.teacher_id = auth.uid()
    );
$$;

create or replace function public.has_media_consent(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.consents c
    join public.student_parents sp
      on sp.student_id = c.student_id
     and sp.parent_id = c.parent_id
    where c.student_id = target_student_id
      and sp.parent_id = auth.uid()
      and c.consent_type = 'media'
      and c.granted = true
  );
$$;

create or replace function public.is_conversation_participant(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin()
    or exists (
      select 1
      from public.conversations c
      where c.id = target_conversation_id
        and (c.parent_id = auth.uid() or c.teacher_id = auth.uid())
    );
$$;

create or replace function public.touch_conversation_last_message()
returns trigger
language plpgsql
as $$
begin
  update public.conversations
  set last_message_at = coalesce(new.created_at, timezone('utc', now()))
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger update_conversation_last_message
after insert on public.messages
for each row execute procedure public.touch_conversation_last_message();

create index if not exists idx_profiles_role_key on public.profiles (role_key);
create index if not exists idx_students_primary_classroom on public.students (primary_classroom_id);
create index if not exists idx_attendance_student_date on public.attendance (student_id, attendance_date);
create index if not exists idx_daily_logs_student_date on public.daily_logs (student_id, log_date);
create index if not exists idx_invoices_student on public.invoices (student_id);
create index if not exists idx_media_student on public.media (student_id);
create index if not exists idx_messages_conversation on public.messages (conversation_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.parents enable row level security;
alter table public.teachers enable row level security;
alter table public.classrooms enable row level security;
alter table public.teacher_classrooms enable row level security;
alter table public.students enable row level security;
alter table public.student_parents enable row level security;
alter table public.enrollments enable row level security;
alter table public.attendance enable row level security;
alter table public.daily_logs enable row level security;
alter table public.meals enable row level security;
alter table public.menu_plans enable row level security;
alter table public.announcements enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.events enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.consents enable row level security;
alter table public.media enable row level security;
alter table public.device_tokens enable row level security;

create policy "profiles_select_self_or_admin" on public.profiles
for select using (auth.uid() = id or public.is_admin());

create policy "profiles_update_self_or_admin" on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

create policy "parents_select_self_or_admin" on public.parents
for select using (id = auth.uid() or public.is_admin());

create policy "teachers_select_self_or_admin" on public.teachers
for select using (id = auth.uid() or public.is_admin());

create policy "classrooms_select_scoped" on public.classrooms
for select using (public.has_classroom_access(id));

create policy "classrooms_manage_admin" on public.classrooms
for all using (public.is_admin())
with check (public.is_admin());

create policy "teacher_classrooms_select_scoped" on public.teacher_classrooms
for select using (teacher_id = auth.uid() or public.is_admin());

create policy "teacher_classrooms_manage_admin" on public.teacher_classrooms
for all using (public.is_admin())
with check (public.is_admin());

create policy "students_select_scoped" on public.students
for select using (public.has_student_access(id));

create policy "students_manage_admin" on public.students
for all using (public.is_admin())
with check (public.is_admin());

create policy "student_parents_select_scoped" on public.student_parents
for select using (parent_id = auth.uid() or public.has_student_access(student_id) or public.is_admin());

create policy "student_parents_manage_admin" on public.student_parents
for all using (public.is_admin())
with check (public.is_admin());

create policy "enrollments_select_scoped" on public.enrollments
for select using (public.has_student_access(student_id) or public.has_classroom_access(classroom_id));

create policy "enrollments_manage_admin" on public.enrollments
for all using (public.is_admin())
with check (public.is_admin());

create policy "attendance_select_scoped" on public.attendance
for select using (public.has_student_access(student_id));

create policy "attendance_manage_teacher_admin" on public.attendance
for insert with check (
  public.is_admin()
  or exists (
    select 1
    from public.students s
    where s.id = student_id
      and public.has_classroom_access(s.primary_classroom_id)
  )
);

create policy "attendance_update_teacher_admin" on public.attendance
for update using (
  public.is_admin()
  or exists (
    select 1
    from public.students s
    where s.id = student_id
      and public.has_classroom_access(s.primary_classroom_id)
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.students s
    where s.id = student_id
      and public.has_classroom_access(s.primary_classroom_id)
  )
);

create policy "daily_logs_select_scoped" on public.daily_logs
for select using (public.has_student_access(student_id));

create policy "daily_logs_manage_teacher_admin" on public.daily_logs
for all using (
  public.is_admin()
  or exists (
    select 1
    from public.students s
    where s.id = student_id
      and public.has_classroom_access(s.primary_classroom_id)
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.students s
    where s.id = student_id
      and public.has_classroom_access(s.primary_classroom_id)
  )
);

create policy "meals_select_authenticated" on public.meals
for select to authenticated using (true);

create policy "meals_manage_admin" on public.meals
for all using (public.is_admin())
with check (public.is_admin());

create policy "menu_plans_select_authenticated" on public.menu_plans
for select to authenticated using (true);

create policy "menu_plans_manage_admin" on public.menu_plans
for all using (public.is_admin())
with check (public.is_admin());

create policy "announcements_select_scoped" on public.announcements
for select using (
  audience_scope = 'all'
  or (audience_scope = 'parents' and public.current_role_key() = 'parent')
  or (audience_scope = 'teachers' and public.current_role_key() = 'teacher')
  or (audience_scope = 'classroom' and classroom_id is not null and public.has_classroom_access(classroom_id))
  or public.is_admin()
);

create policy "announcements_manage_admin" on public.announcements
for all using (public.is_admin())
with check (public.is_admin());

create policy "conversations_select_scoped" on public.conversations
for select using (parent_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

create policy "conversations_insert_scoped" on public.conversations
for insert with check (parent_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

create policy "conversations_update_scoped" on public.conversations
for update using (parent_id = auth.uid() or teacher_id = auth.uid() or public.is_admin())
with check (parent_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

create policy "messages_select_scoped" on public.messages
for select using (public.is_conversation_participant(conversation_id));

create policy "messages_insert_scoped" on public.messages
for insert with check (sender_id = auth.uid() and public.is_conversation_participant(conversation_id));

create policy "events_select_scoped" on public.events
for select using (classroom_id is null or public.has_classroom_access(classroom_id) or public.is_admin());

create policy "events_manage_teacher_admin" on public.events
for all using (classroom_id is null and public.is_admin() or classroom_id is not null and public.has_classroom_access(classroom_id) or public.is_admin())
with check (classroom_id is null and public.is_admin() or classroom_id is not null and public.has_classroom_access(classroom_id) or public.is_admin());

create policy "invoices_select_scoped" on public.invoices
for select using (public.has_student_access(student_id));

create policy "invoices_manage_admin" on public.invoices
for all using (public.is_admin())
with check (public.is_admin());

create policy "payments_select_scoped" on public.payments
for select using (
  exists (
    select 1
    from public.invoices i
    where i.id = invoice_id
      and public.has_student_access(i.student_id)
  )
);

create policy "payments_manage_admin" on public.payments
for all using (public.is_admin())
with check (public.is_admin());

create policy "consents_select_scoped" on public.consents
for select using (parent_id = auth.uid() or public.is_admin());

create policy "consents_manage_parent_admin" on public.consents
for all using (parent_id = auth.uid() or public.is_admin())
with check (parent_id = auth.uid() or public.is_admin());

create policy "media_select_scoped" on public.media
for select using (
  public.is_admin()
  or public.has_classroom_access(classroom_id)
  or (public.has_student_access(student_id) and public.has_media_consent(student_id))
);

create policy "media_manage_teacher_admin" on public.media
for all using (public.is_admin() or public.has_classroom_access(classroom_id))
with check (public.is_admin() or public.has_classroom_access(classroom_id));

create policy "device_tokens_select_self_or_admin" on public.device_tokens
for select using (profile_id = auth.uid() or public.is_admin());

create policy "device_tokens_manage_self_or_admin" on public.device_tokens
for all using (profile_id = auth.uid() or public.is_admin())
with check (profile_id = auth.uid() or public.is_admin());

insert into storage.buckets (id, name, public)
values ('student-media', 'student-media', false)
on conflict (id) do nothing;

create policy "student_media_select_scoped"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'student-media'
  and exists (
    select 1
    from public.media m
    where m.storage_path = name
      and (
        public.is_admin()
        or public.has_classroom_access(m.classroom_id)
        or (public.has_student_access(m.student_id) and public.has_media_consent(m.student_id))
      )
  )
);

create policy "student_media_insert_teacher_admin"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'student-media'
  and (
    public.is_admin()
    or exists (
      select 1
      from public.media m
      where m.storage_path = name
        and public.has_classroom_access(m.classroom_id)
    )
  )
);

