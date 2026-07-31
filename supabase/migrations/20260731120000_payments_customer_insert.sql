-- Phase 2 — allow a customer to record the payment row for their own delivery.
--
-- The initial schema assumed payments are written server-side (service role)
-- after the gateway places a hold. Phase 2 mocks the gateway on-device (local
-- Supabase runs with edge functions disabled), so the customer app itself
-- inserts the 'hold' payment right after creating the delivery. This policy
-- scopes that insert to the caller's own delivery. When real server-side
-- capture arrives (Phase 4), the hold creation can move back behind the
-- service role and this policy can be tightened or removed.

create policy payments_insert_customer on payments
  for insert with check (
    exists (
      select 1 from deliveries d
      where d.id = payments.delivery_id
        and d.customer_id = auth.uid()
    )
  );
