-- Lovely Logistics — initial schema (Phase 1)
-- Data model from plan.md §2. Native Postgres enums; per-status delivery
-- history in a dedicated delivery_status_events table.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type delivery_status as enum (
  'pending',            -- created, not yet matched to a rider
  'assigned',           -- a rider accepted the job
  'heading_to_pickup',
  'picked_up',
  'in_transit',
  'delivered',
  'cancelled'
);

create type payment_method as enum ('card', 'transfer', 'cash');

-- Delivery-confirmed charging model: hold at booking, capture on delivery.
create type payment_status as enum ('hold', 'captured', 'refunded', 'failed');

create type bike_status as enum ('available', 'in_use', 'maintenance', 'broken');

create type shift_status as enum ('active', 'ended');

create type package_size as enum ('small', 'medium', 'large');

create type rider_employment_status as enum ('active', 'suspended', 'terminated');

create type message_sender as enum ('customer', 'rider');

-- ---------------------------------------------------------------------------
-- Profile tables (keyed 1:1 to auth.users)
-- ---------------------------------------------------------------------------
create table customers (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null,
  phone       text,
  email       text,
  created_at  timestamptz not null default now()
);

create table riders (
  id                 uuid primary key references auth.users (id) on delete cascade,
  full_name          text not null,
  phone              text not null,
  photo_url          text,
  emergency_contact  text,
  employment_status  rider_employment_status not null default 'active',
  -- Riders are admin-created with a temp PIN; force a reset on first login.
  must_change_pin    boolean not null default true,
  created_at         timestamptz not null default now()
);

-- Single admin role for v1. Membership in this table = admin.
create table admins (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  created_at  timestamptz not null default now()
);

create table customer_addresses (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references customers (id) on delete cascade,
  label          text,
  line           text not null,
  lat            double precision not null,
  lng            double precision not null,
  contact_name   text,
  contact_phone  text,
  notes          text,
  created_at     timestamptz not null default now()
);
create index customer_addresses_customer_id_idx on customer_addresses (customer_id);

-- ---------------------------------------------------------------------------
-- Fleet
-- ---------------------------------------------------------------------------
create table bikes (
  id                   uuid primary key default gen_random_uuid(),
  plate                text not null unique,
  status               bike_status not null default 'available',
  last_maintenance_at  timestamptz,
  created_at           timestamptz not null default now()
);

create table shifts (
  id                      uuid primary key default gen_random_uuid(),
  rider_id                uuid not null references riders (id),
  bike_id                 uuid not null references bikes (id),
  status                  shift_status not null default 'active',
  started_at              timestamptz not null default now(),
  ended_at                timestamptz,
  start_checklist_passed  boolean,
  end_checklist_passed    boolean,
  cash_collected_total    integer,  -- kobo, reconciled at shift end
  created_at              timestamptz not null default now()
);
create index shifts_rider_id_idx on shifts (rider_id);
create index shifts_status_idx on shifts (status);

-- ---------------------------------------------------------------------------
-- Deliveries
-- Pickup/dropoff are snapshots on the delivery (lat/lng kept as columns so the
-- rider job feed can sort by nearest pickup).
-- ---------------------------------------------------------------------------
create table deliveries (
  id                    uuid primary key default gen_random_uuid(),
  customer_id           uuid not null references customers (id),
  rider_id              uuid references riders (id),

  pickup_line           text not null,
  pickup_lat            double precision not null,
  pickup_lng            double precision not null,
  pickup_contact_name   text,
  pickup_contact_phone  text,
  pickup_notes          text,

  dropoff_line          text not null,
  dropoff_lat           double precision not null,
  dropoff_lng           double precision not null,
  dropoff_contact_name  text,
  dropoff_contact_phone text,
  dropoff_notes         text,

  package_size          package_size not null,
  package_photo_url     text,
  status                delivery_status not null default 'pending',
  proof_of_delivery_url text,
  fare_amount           integer,  -- quoted fare in kobo (shown before payment)
  scheduled_for         timestamptz,  -- null = deliver now
  created_at            timestamptz not null default now()
);
create index deliveries_status_idx on deliveries (status);
create index deliveries_rider_id_idx on deliveries (rider_id);
create index deliveries_customer_id_idx on deliveries (customer_id);
create index deliveries_created_at_idx on deliveries (created_at);

-- Append-only status history (one row per transition).
create table delivery_status_events (
  id           uuid primary key default gen_random_uuid(),
  delivery_id  uuid not null references deliveries (id) on delete cascade,
  status       delivery_status not null,
  at           timestamptz not null default now(),
  changed_by   uuid  -- auth.users id of whoever triggered the change (nullable)
);
create index delivery_status_events_delivery_id_idx on delivery_status_events (delivery_id);

-- Automatically log a status event on insert and on every status change.
create function log_delivery_status_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into delivery_status_events (delivery_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger deliveries_log_status_event
  after insert or update of status on deliveries
  for each row execute function log_delivery_status_event();

-- ---------------------------------------------------------------------------
-- Payments (one per delivery)
-- ---------------------------------------------------------------------------
create table payments (
  id           uuid primary key default gen_random_uuid(),
  delivery_id  uuid not null unique references deliveries (id) on delete cascade,
  method       payment_method not null,
  status       payment_status not null,
  amount       integer not null,  -- kobo
  currency     text not null default 'NGN' check (currency = 'NGN'),
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Chat (archived on delivery completion by the app)
-- ---------------------------------------------------------------------------
create table messages (
  id           uuid primary key default gen_random_uuid(),
  delivery_id  uuid not null references deliveries (id) on delete cascade,
  sender       message_sender not null,
  sender_id    uuid,  -- auth.users id
  text         text not null,
  created_at   timestamptz not null default now()
);
create index messages_delivery_id_idx on messages (delivery_id);

-- ---------------------------------------------------------------------------
-- Ratings (one per delivery)
-- ---------------------------------------------------------------------------
create table ratings (
  id           uuid primary key default gen_random_uuid(),
  delivery_id  uuid not null unique references deliveries (id) on delete cascade,
  customer_id  uuid not null references customers (id),
  rider_id     uuid not null references riders (id),
  stars        smallint not null check (stars between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now()
);
create index ratings_rider_id_idx on ratings (rider_id);
