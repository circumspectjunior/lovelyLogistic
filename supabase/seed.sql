-- Lovely Logistics — local development seed.
-- Runs on `supabase db reset`. NOT for production.
-- All seeded accounts use the password: password123

-- ---------------------------------------------------------------------------
-- Auth users (admin, two riders, one customer)
-- The on_auth_user_created trigger auto-creates the customers profile for the
-- customer; riders/admins carry role metadata so the trigger skips them, and
-- we insert their profile rows explicitly below.
-- ---------------------------------------------------------------------------
insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111',
   'authenticated', 'authenticated', 'admin@lovely.test',
   crypt('password123', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"role":"admin","full_name":"Ada Admin"}'),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
   'authenticated', 'authenticated', 'rider1@lovely.test',
   crypt('password123', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"role":"rider","full_name":"Emeka Rider"}'),
  ('00000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333',
   'authenticated', 'authenticated', 'rider2@lovely.test',
   crypt('password123', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"role":"rider","full_name":"Bola Rider"}'),
  ('00000000-0000-0000-0000-000000000000', '44444444-4444-4444-4444-444444444444',
   'authenticated', 'authenticated', 'customer@lovely.test',
   crypt('password123', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}',
   '{"role":"customer","full_name":"Chidi Customer"}');

-- Email identities so the seeded accounts can actually sign in.
insert into auth.identities
  (id, user_id, identity_data, provider, provider_id, last_sign_in_at,
   created_at, updated_at)
values
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
   '{"sub":"11111111-1111-1111-1111-111111111111","email":"admin@lovely.test"}',
   'email', '11111111-1111-1111-1111-111111111111', now(), now(), now()),
  (gen_random_uuid(), '22222222-2222-2222-2222-222222222222',
   '{"sub":"22222222-2222-2222-2222-222222222222","email":"rider1@lovely.test"}',
   'email', '22222222-2222-2222-2222-222222222222', now(), now(), now()),
  (gen_random_uuid(), '33333333-3333-3333-3333-333333333333',
   '{"sub":"33333333-3333-3333-3333-333333333333","email":"rider2@lovely.test"}',
   'email', '33333333-3333-3333-3333-333333333333', now(), now(), now()),
  (gen_random_uuid(), '44444444-4444-4444-4444-444444444444',
   '{"sub":"44444444-4444-4444-4444-444444444444","email":"customer@lovely.test"}',
   'email', '44444444-4444-4444-4444-444444444444', now(), now(), now());

-- ---------------------------------------------------------------------------
-- Profiles (customer row already created by the signup trigger)
-- ---------------------------------------------------------------------------
insert into admins (id, full_name)
values ('11111111-1111-1111-1111-111111111111', 'Ada Admin');

insert into riders (id, full_name, phone, employment_status, must_change_pin)
values
  ('22222222-2222-2222-2222-222222222222', 'Emeka Rider', '+2348010000001', 'active', false),
  ('33333333-3333-3333-3333-333333333333', 'Bola Rider',  '+2348010000002', 'active', false);

update customers
  set phone = '+2348020000001'
  where id = '44444444-4444-4444-4444-444444444444';

insert into customer_addresses (customer_id, label, line, lat, lng, contact_name, contact_phone)
values
  ('44444444-4444-4444-4444-444444444444', 'Home',
   '15 Admiralty Way, Lekki Phase 1, Lagos', 6.4281, 3.4219, 'Chidi Customer', '+2348020000001'),
  ('44444444-4444-4444-4444-444444444444', 'Office',
   '1 Adeola Odeku St, Victoria Island, Lagos', 6.4281, 3.4219, 'Chidi Customer', '+2348020000001');

-- ---------------------------------------------------------------------------
-- Fleet
-- ---------------------------------------------------------------------------
insert into bikes (id, plate, status, last_maintenance_at)
values
  ('b1000000-0000-0000-0000-000000000001', 'LAG-101-AA', 'available', now() - interval '10 days'),
  ('b1000000-0000-0000-0000-000000000002', 'LAG-102-AB', 'in_use',    now() - interval '3 days'),
  ('b1000000-0000-0000-0000-000000000003', 'LAG-103-AC', 'maintenance', now() - interval '40 days'),
  ('b1000000-0000-0000-0000-000000000004', 'LAG-104-AD', 'available', now() - interval '1 day');

-- An active shift for rider1 on bike 2.
insert into shifts (rider_id, bike_id, status, start_checklist_passed)
values ('22222222-2222-2222-2222-222222222222',
        'b1000000-0000-0000-0000-000000000002', 'active', true);

-- ---------------------------------------------------------------------------
-- Deliveries (status_events auto-logged by trigger)
--   d1: unclaimed (pending) — shows up in the rider job feed
--   d2: assigned to rider1, with a card payment on hold
-- ---------------------------------------------------------------------------
insert into deliveries
  (id, customer_id, rider_id,
   pickup_line, pickup_lat, pickup_lng, pickup_contact_name, pickup_contact_phone,
   dropoff_line, dropoff_lat, dropoff_lng, dropoff_contact_name, dropoff_contact_phone,
   package_size, status, fare_amount)
values
  ('a1a1a1a1-0000-0000-0000-000000000001',
   '44444444-4444-4444-4444-444444444444', null,
   '15 Admiralty Way, Lekki Phase 1, Lagos', 6.4281, 3.4219, 'Chidi Customer', '+2348020000001',
   '1 Adeola Odeku St, Victoria Island, Lagos', 6.4310, 3.4210, 'Ngozi', '+2348020000099',
   'small', 'pending', 150000),
  ('a2a2a2a2-0000-0000-0000-000000000002',
   '44444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222',
   '25 Awolowo Rd, Ikoyi, Lagos', 6.4501, 3.4340, 'Chidi Customer', '+2348020000001',
   '10 Bourdillon Rd, Ikoyi, Lagos', 6.4520, 3.4360, 'Tunde', '+2348020000088',
   'medium', 'assigned', 220000);

insert into payments (delivery_id, method, status, amount)
values ('a2a2a2a2-0000-0000-0000-000000000002', 'card', 'hold', 220000);
