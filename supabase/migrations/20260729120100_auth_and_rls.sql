-- Lovely Logistics — auth wiring + Row-Level Security (Phase 1)
--
-- Roles:
--   customer — self-signup (email/password); auto-gets a customers profile row
--   rider    — admin-created (phone + temp PIN); riders row created server-side
--   admin    — single role for v1; membership in the admins table
--
-- The admin dashboard talks to the DB with the service-role key, which bypasses
-- RLS. These policies govern the two mobile apps (anon/authenticated clients).

-- ---------------------------------------------------------------------------
-- Role helpers (security definer so they can read admins/riders without
-- tripping those tables' own RLS)
-- ---------------------------------------------------------------------------
create function is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from admins where id = auth.uid());
$$;

create function is_rider()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from riders where id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Create a customers profile row on signup.
-- Riders/admins are provisioned server-side and carry role='rider'/'admin' in
-- user metadata, so we skip them here.
-- ---------------------------------------------------------------------------
create function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'role', 'customer') = 'customer' then
    insert into customers (id, full_name, email)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      new.email
    );
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------------
alter table customers            enable row level security;
alter table customer_addresses   enable row level security;
alter table riders               enable row level security;
alter table admins               enable row level security;
alter table bikes                enable row level security;
alter table shifts               enable row level security;
alter table deliveries           enable row level security;
alter table delivery_status_events enable row level security;
alter table payments             enable row level security;
alter table messages             enable row level security;
alter table ratings              enable row level security;

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
create policy customers_select_own on customers
  for select using (id = auth.uid() or is_admin());
create policy customers_insert_self on customers
  for insert with check (id = auth.uid());
create policy customers_update_own on customers
  for update using (id = auth.uid()) with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- customer_addresses (own only)
-- ---------------------------------------------------------------------------
create policy addresses_select_own on customer_addresses
  for select using (customer_id = auth.uid() or is_admin());
create policy addresses_insert_own on customer_addresses
  for insert with check (customer_id = auth.uid());
create policy addresses_update_own on customer_addresses
  for update using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy addresses_delete_own on customer_addresses
  for delete using (customer_id = auth.uid());

-- ---------------------------------------------------------------------------
-- riders — own row, admin, or the customer of a delivery this rider is on
-- (so the tracking screen can show rider name/photo/rating)
-- ---------------------------------------------------------------------------
create policy riders_select on riders
  for select using (
    id = auth.uid()
    or is_admin()
    or exists (
      select 1 from deliveries d
      where d.rider_id = riders.id and d.customer_id = auth.uid()
    )
  );
create policy riders_update_own on riders
  for update using (id = auth.uid()) with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- admins — visible only to admins (writes via service role)
-- ---------------------------------------------------------------------------
create policy admins_select on admins
  for select using (is_admin());

-- ---------------------------------------------------------------------------
-- bikes — riders and admins can read; writes via service role/admin
-- ---------------------------------------------------------------------------
create policy bikes_select on bikes
  for select using (is_rider() or is_admin());

-- ---------------------------------------------------------------------------
-- shifts — a rider manages their own; admins see all
-- ---------------------------------------------------------------------------
create policy shifts_select on shifts
  for select using (rider_id = auth.uid() or is_admin());
create policy shifts_insert_own on shifts
  for insert with check (rider_id = auth.uid() and is_rider());
create policy shifts_update_own on shifts
  for update using (rider_id = auth.uid() or is_admin())
  with check (rider_id = auth.uid() or is_admin());

-- ---------------------------------------------------------------------------
-- deliveries
--   customer: own deliveries
--   rider: assigned deliveries + the unclaimed (pending) job feed
--   admin: all
-- ---------------------------------------------------------------------------
create policy deliveries_select on deliveries
  for select using (
    customer_id = auth.uid()
    or rider_id = auth.uid()
    or (is_rider() and status = 'pending')
    or is_admin()
  );
create policy deliveries_insert_customer on deliveries
  for insert with check (customer_id = auth.uid() and status = 'pending');
create policy deliveries_update on deliveries
  for update using (
    customer_id = auth.uid()
    or rider_id = auth.uid()
    or (is_rider() and status = 'pending')  -- rider accepting an unclaimed job
    or is_admin()
  )
  with check (
    customer_id = auth.uid()
    or rider_id = auth.uid()
    or is_admin()
  );

-- ---------------------------------------------------------------------------
-- delivery_status_events — read-only to clients (rows written by trigger)
-- ---------------------------------------------------------------------------
create policy status_events_select on delivery_status_events
  for select using (
    is_admin()
    or exists (
      select 1 from deliveries d
      where d.id = delivery_status_events.delivery_id
        and (d.customer_id = auth.uid() or d.rider_id = auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- payments — visible to the delivery's customer/rider/admin.
-- Writes are server-side (service role) except a rider marking cash collected.
-- ---------------------------------------------------------------------------
create policy payments_select on payments
  for select using (
    is_admin()
    or exists (
      select 1 from deliveries d
      where d.id = payments.delivery_id
        and (d.customer_id = auth.uid() or d.rider_id = auth.uid())
    )
  );
create policy payments_update_rider_cash on payments
  for update using (
    is_admin()
    or exists (
      select 1 from deliveries d
      where d.id = payments.delivery_id and d.rider_id = auth.uid()
    )
  )
  with check (
    is_admin()
    or exists (
      select 1 from deliveries d
      where d.id = payments.delivery_id and d.rider_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- messages — the delivery's customer and rider; sender must be the caller
-- ---------------------------------------------------------------------------
create policy messages_select on messages
  for select using (
    is_admin()
    or exists (
      select 1 from deliveries d
      where d.id = messages.delivery_id
        and (d.customer_id = auth.uid() or d.rider_id = auth.uid())
    )
  );
create policy messages_insert on messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from deliveries d
      where d.id = messages.delivery_id
        and (d.customer_id = auth.uid() or d.rider_id = auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- ratings — the customer rates their delivered order; both parties can read
-- ---------------------------------------------------------------------------
create policy ratings_select on ratings
  for select using (
    customer_id = auth.uid() or rider_id = auth.uid() or is_admin()
  );
create policy ratings_insert_customer on ratings
  for insert with check (customer_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Table privileges
-- RLS filters *rows*, but the PostgREST roles still need table-level grants.
-- Raw SQL migrations don't auto-grant (unlike tables created via Studio), so
-- grant DML to authenticated (row access is then governed by the policies
-- above) and full access to service_role (used by the admin dashboard).
-- anon needs no public-table access: auth/signup go through the auth schema.
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public
  to authenticated;
grant select, insert, update, delete on all tables in schema public
  to service_role;
