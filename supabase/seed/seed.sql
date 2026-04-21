truncate table public.device_tokens restart identity cascade;
truncate table public.media restart identity cascade;
truncate table public.consents restart identity cascade;
truncate table public.payments restart identity cascade;
truncate table public.invoices restart identity cascade;
truncate table public.events restart identity cascade;
truncate table public.messages restart identity cascade;
truncate table public.conversations restart identity cascade;
truncate table public.announcements restart identity cascade;
truncate table public.menu_plans restart identity cascade;
truncate table public.meals restart identity cascade;
truncate table public.daily_logs restart identity cascade;
truncate table public.attendance restart identity cascade;
truncate table public.enrollments restart identity cascade;
truncate table public.student_parents restart identity cascade;
truncate table public.students restart identity cascade;
truncate table public.teacher_classrooms restart identity cascade;
truncate table public.classrooms restart identity cascade;
truncate table public.teachers restart identity cascade;
truncate table public.parents restart identity cascade;
truncate table public.profiles restart identity cascade;

delete from auth.identities
where user_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222221',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333331',
  '33333333-3333-3333-3333-333333333332',
  '33333333-3333-3333-3333-333333333333',
  '33333333-3333-3333-3333-333333333334'
);

delete from auth.users
where id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222221',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333331',
  '33333333-3333-3333-3333-333333333332',
  '33333333-3333-3333-3333-333333333333',
  '33333333-3333-3333-3333-333333333334'
);

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  email_change_confirm_status,
  is_sso_user
)
values
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('22222222-2222-2222-2222-222222222221', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'elif@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mert@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('33333333-3333-3333-3333-333333333331', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ayse@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('33333333-3333-3333-3333-333333333332', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'fatma@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'can@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false),
  ('33333333-3333-3333-3333-333333333334', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'zeynep@myfriendskids.test', extensions.crypt('Demo1234!', extensions.gen_salt('bf')), timezone('utc', now()), '{"provider":"email","providers":["email"]}', '{}'::jsonb, timezone('utc', now()), timezone('utc', now()), '', '', '', '', 0, false);

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  created_at,
  updated_at
)
values
  (extensions.gen_random_uuid(), '11111111-1111-1111-1111-111111111111', jsonb_build_object('sub', '11111111-1111-1111-1111-111111111111', 'email', 'admin@myfriendskids.test'), 'email', 'admin@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '22222222-2222-2222-2222-222222222221', jsonb_build_object('sub', '22222222-2222-2222-2222-222222222221', 'email', 'elif@myfriendskids.test'), 'email', 'elif@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '22222222-2222-2222-2222-222222222222', jsonb_build_object('sub', '22222222-2222-2222-2222-222222222222', 'email', 'mert@myfriendskids.test'), 'email', 'mert@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '33333333-3333-3333-3333-333333333331', jsonb_build_object('sub', '33333333-3333-3333-3333-333333333331', 'email', 'ayse@myfriendskids.test'), 'email', 'ayse@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '33333333-3333-3333-3333-333333333332', jsonb_build_object('sub', '33333333-3333-3333-3333-333333333332', 'email', 'fatma@myfriendskids.test'), 'email', 'fatma@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '33333333-3333-3333-3333-333333333333', jsonb_build_object('sub', '33333333-3333-3333-3333-333333333333', 'email', 'can@myfriendskids.test'), 'email', 'can@myfriendskids.test', timezone('utc', now()), timezone('utc', now())),
  (extensions.gen_random_uuid(), '33333333-3333-3333-3333-333333333334', jsonb_build_object('sub', '33333333-3333-3333-3333-333333333334', 'email', 'zeynep@myfriendskids.test'), 'email', 'zeynep@myfriendskids.test', timezone('utc', now()), timezone('utc', now()));

insert into public.profiles (id, role_key, full_name, email, phone)
values
  ('11111111-1111-1111-1111-111111111111', 'admin', 'Derya Yönetici', 'admin@myfriendskids.test', '05001112233'),
  ('22222222-2222-2222-2222-222222222221', 'teacher', 'Elif Öğretmen', 'elif@myfriendskids.test', '05004445566'),
  ('22222222-2222-2222-2222-222222222222', 'teacher', 'Mert Öğretmen', 'mert@myfriendskids.test', '05007778899'),
  ('33333333-3333-3333-3333-333333333331', 'parent', 'Ayşe Kaya', 'ayse@myfriendskids.test', '05301112233'),
  ('33333333-3333-3333-3333-333333333332', 'parent', 'Fatma Demir', 'fatma@myfriendskids.test', '05302223344'),
  ('33333333-3333-3333-3333-333333333333', 'parent', 'Can Yılmaz', 'can@myfriendskids.test', '05303334455'),
  ('33333333-3333-3333-3333-333333333334', 'parent', 'Zeynep Arslan', 'zeynep@myfriendskids.test', '05304445566');

insert into public.parents (id, emergency_contact_name, emergency_contact_phone)
values
  ('33333333-3333-3333-3333-333333333331', 'Mehmet Kaya', '05305556677'),
  ('33333333-3333-3333-3333-333333333332', 'Ahmet Demir', '05306667788'),
  ('33333333-3333-3333-3333-333333333333', 'Dilan Yılmaz', '05307778899'),
  ('33333333-3333-3333-3333-333333333334', 'Selin Arslan', '05308889900');

insert into public.teachers (id, branch, hired_at)
values
  ('22222222-2222-2222-2222-222222222221', 'Okul Öncesi', '2024-09-01'),
  ('22222222-2222-2222-2222-222222222222', 'Okul Öncesi', '2024-09-01');

insert into public.classrooms (id, name, age_group, capacity)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Gökkuşağı', '3-4 Yaş', 10),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Yıldızlar', '4-5 Yaş', 12);

insert into public.teacher_classrooms (teacher_id, classroom_id)
values
  ('22222222-2222-2222-2222-222222222221', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2');

insert into public.students (id, full_name, birth_date, primary_classroom_id, allergy_notes, photo_url)
values
  ('44444444-4444-4444-4444-444444444441', 'Deniz Kaya', '2021-04-12', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Çilek hassasiyeti', null),
  ('44444444-4444-4444-4444-444444444442', 'Aras Demir', '2021-01-16', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', null, null),
  ('44444444-4444-4444-4444-444444444443', 'Ece Yılmaz', '2020-11-02', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', null, null),
  ('44444444-4444-4444-4444-444444444444', 'Ada Kaya', '2020-09-21', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', null, null),
  ('44444444-4444-4444-4444-444444444445', 'Kuzey Arslan', '2020-07-09', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Laktoz takibi', null),
  ('44444444-4444-4444-4444-444444444446', 'Lina Demir', '2020-03-15', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', null, null);

insert into public.student_parents (student_id, parent_id, relationship, is_primary)
values
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333331', 'Anne', true),
  ('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333331', 'Anne', true),
  ('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333332', 'Anne', true),
  ('44444444-4444-4444-4444-444444444446', '33333333-3333-3333-3333-333333333332', 'Anne', true),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333333', 'Baba', true),
  ('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333334', 'Anne', true);

insert into public.enrollments (student_id, classroom_id, start_date, status)
values
  ('44444444-4444-4444-4444-444444444441', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '2025-09-01', 'active'),
  ('44444444-4444-4444-4444-444444444442', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '2025-09-01', 'active'),
  ('44444444-4444-4444-4444-444444444443', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '2025-09-01', 'active'),
  ('44444444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '2025-09-01', 'active'),
  ('44444444-4444-4444-4444-444444444445', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '2025-09-01', 'active'),
  ('44444444-4444-4444-4444-444444444446', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '2025-09-01', 'active');

insert into public.attendance (student_id, attendance_date, status, note, recorded_by)
values
  ('44444444-4444-4444-4444-444444444441', '2026-04-18', 'present', null, '22222222-2222-2222-2222-222222222221'),
  ('44444444-4444-4444-4444-444444444442', '2026-04-18', 'absent', 'Aile bilgisi var', '22222222-2222-2222-2222-222222222221'),
  ('44444444-4444-4444-4444-444444444443', '2026-04-18', 'present', null, '22222222-2222-2222-2222-222222222221'),
  ('44444444-4444-4444-4444-444444444444', '2026-04-18', 'late', 'Servis gecikmesi', '22222222-2222-2222-2222-222222222222'),
  ('44444444-4444-4444-4444-444444444445', '2026-04-18', 'present', null, '22222222-2222-2222-2222-222222222222'),
  ('44444444-4444-4444-4444-444444444446', '2026-04-18', 'present', null, '22222222-2222-2222-2222-222222222222');

insert into public.daily_logs (student_id, log_date, meal_status, sleep_status, toilet_note, teacher_note, recorded_by)
values
  ('44444444-4444-4444-4444-444444444441', '2026-04-18', 'ate_all', 'slept', '2 kez tuvalet', 'Boyama etkinliğine aktif katıldı.', '22222222-2222-2222-2222-222222222221'),
  ('44444444-4444-4444-4444-444444444444', '2026-04-18', 'ate_some', 'slept', null, 'Uykuya geç daldı.', '22222222-2222-2222-2222-222222222222');

insert into public.meals (id, title, meal_type, allergen_note)
values
  ('55555555-5555-5555-5555-555555555551', 'Peynir, zeytin ve meyve', 'morning_snack', null),
  ('55555555-5555-5555-5555-555555555552', 'Mercimek çorbası, tavuk sote, pilav, yoğurt', 'lunch', null),
  ('55555555-5555-5555-5555-555555555553', 'Ev yapımı kek ve süt', 'afternoon_snack', 'Gluten içerir');

insert into public.menu_plans (id, service_date, morning_meal_id, lunch_meal_id, afternoon_meal_id, note, created_by)
values
  ('66666666-6666-6666-6666-666666666661', '2026-04-20', '55555555-5555-5555-5555-555555555551', '55555555-5555-5555-5555-555555555552', '55555555-5555-5555-5555-555555555553', 'Haftalık örnek plan', '11111111-1111-1111-1111-111111111111');

insert into public.announcements (id, title, content, audience_scope, classroom_id, created_by, published_at)
values
  ('77777777-7777-7777-7777-777777777771', '23 Nisan prova hatırlatması', 'Çocuklarımızın yarın rahat kıyafet ile gelmesini rica ediyoruz.', 'all', null, '11111111-1111-1111-1111-111111111111', '2026-04-17T09:00:00Z');

insert into public.conversations (id, subject, student_id, parent_id, teacher_id, last_message_at)
values
  ('88888888-8888-8888-8888-888888888881', 'Deniz Kaya günlük durumu', '44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222221', '2026-04-18T12:49:00Z');

insert into public.messages (id, conversation_id, sender_id, body, created_at)
values
  ('99999999-9999-9999-9999-999999999991', '88888888-8888-8888-8888-888888888881', '33333333-3333-3333-3333-333333333331', 'Bugün çıkışta biraz erken alacağım.', '2026-04-18T12:45:00Z'),
  ('99999999-9999-9999-9999-999999999992', '88888888-8888-8888-8888-888888888881', '22222222-2222-2222-2222-222222222221', 'Bilgim var, hazır ederiz.', '2026-04-18T12:49:00Z');

insert into public.events (id, title, description, starts_at, ends_at, classroom_id, created_by)
values
  ('12121212-1212-1212-1212-121212121211', 'Bahçe etkinliği', 'Sınıf bazlı doğa keşfi oyunu.', '2026-04-21T10:00:00Z', '2026-04-21T11:00:00Z', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222221');

insert into public.invoices (id, student_id, month_label, amount, due_date, status, note)
values
  ('13131313-1313-1313-1313-131313131311', '44444444-4444-4444-4444-444444444441', 'Nisan 2026', 18500, '2026-04-05', 'paid', null),
  ('13131313-1313-1313-1313-131313131312', '44444444-4444-4444-4444-444444444444', 'Nisan 2026', 18500, '2026-04-05', 'partial', 'İlk taksit alındı'),
  ('13131313-1313-1313-1313-131313131313', '44444444-4444-4444-4444-444444444442', 'Nisan 2026', 18500, '2026-04-05', 'overdue', null),
  ('13131313-1313-1313-1313-131313131314', '44444444-4444-4444-4444-444444444443', 'Nisan 2026', 18500, '2026-04-05', 'paid', null),
  ('13131313-1313-1313-1313-131313131315', '44444444-4444-4444-4444-444444444445', 'Nisan 2026', 18500, '2026-04-05', 'paid', null),
  ('13131313-1313-1313-1313-131313131316', '44444444-4444-4444-4444-444444444446', 'Nisan 2026', 18500, '2026-04-05', 'pending', null);

insert into public.payments (id, invoice_id, amount, paid_at, method, note)
values
  ('14141414-1414-1414-1414-141414141411', '13131313-1313-1313-1313-131313131311', 18500, '2026-04-03T10:30:00Z', 'Havale', null),
  ('14141414-1414-1414-1414-141414141412', '13131313-1313-1313-1313-131313131312', 9000, '2026-04-04T08:00:00Z', 'Nakit', 'İlk taksit');

insert into public.consents (student_id, parent_id, consent_type, granted, granted_at)
values
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333331', 'media', true, '2025-09-01T08:00:00Z'),
  ('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333331', 'media', true, '2025-09-01T08:00:00Z'),
  ('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333332', 'media', true, '2025-09-01T08:00:00Z'),
  ('44444444-4444-4444-4444-444444444446', '33333333-3333-3333-3333-333333333332', 'media', true, '2025-09-01T08:00:00Z'),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333333', 'media', false, null),
  ('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333334', 'media', true, '2025-09-01T08:00:00Z');

insert into public.media (id, student_id, classroom_id, uploaded_by, storage_path, caption, created_at)
values
  ('15151515-1515-1515-1515-151515151511', '44444444-4444-4444-4444-444444444441', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222221', 'demo/deniz-bahce.jpg', 'Bahçe oyun saatinden bir kare', '2026-04-17T12:00:00Z');

insert into public.device_tokens (profile_id, token, platform)
values
  ('33333333-3333-3333-3333-333333333331', 'ExpoPushToken-demo-parent', 'expo'),
  ('22222222-2222-2222-2222-222222222221', 'ExpoPushToken-demo-teacher', 'expo');
