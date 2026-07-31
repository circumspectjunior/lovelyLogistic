import { quoteFare } from '@lovely/shared';

import type { BookingDraft } from '@/contexts/booking-draft';
import { paymentGateway } from '@/lib/payments';
import { getSupabase } from '@/lib/supabase';

const nullIfEmpty = (value: string): string | null => (value.trim() === '' ? null : value.trim());

interface CreateBookingParams {
  draft: BookingDraft;
  customerId: string;
}

/**
 * Persist a booking: insert the delivery (status 'pending'), place the payment
 * hold, and record the payment row. Card/transfer go through the (mocked)
 * gateway for an authorization hold; cash records the expected amount with no
 * charge. Capture-on-delivery lands in Phase 4. Returns the new delivery id.
 */
export async function createBooking({ draft, customerId }: CreateBookingParams): Promise<string> {
  if (!draft.pickup || !draft.dropoff) {
    throw new Error('Pickup and dropoff are required.');
  }

  const supabase = getSupabase();
  const quote = quoteFare({
    pickup: { lat: draft.pickup.lat, lng: draft.pickup.lng },
    dropoff: { lat: draft.dropoff.lat, lng: draft.dropoff.lng },
    size: draft.size,
  });

  const { data: delivery, error: deliveryError } = await supabase
    .from('deliveries')
    .insert({
      customer_id: customerId,
      pickup_line: draft.pickup.line,
      pickup_lat: draft.pickup.lat,
      pickup_lng: draft.pickup.lng,
      pickup_contact_name: nullIfEmpty(draft.pickup.contactName),
      pickup_contact_phone: nullIfEmpty(draft.pickup.contactPhone),
      pickup_notes: nullIfEmpty(draft.pickup.notes),
      dropoff_line: draft.dropoff.line,
      dropoff_lat: draft.dropoff.lat,
      dropoff_lng: draft.dropoff.lng,
      dropoff_contact_name: nullIfEmpty(draft.dropoff.contactName),
      dropoff_contact_phone: nullIfEmpty(draft.dropoff.contactPhone),
      dropoff_notes: nullIfEmpty(draft.dropoff.notes),
      package_size: draft.size,
      status: 'pending',
      fare_amount: quote.totalKobo,
      scheduled_for: draft.scheduledFor,
    })
    .select('id')
    .single();

  if (deliveryError) throw deliveryError;

  // Card/transfer place a real (here, mocked) authorization hold before we
  // record the payment; cash collects nothing now.
  if (draft.method !== 'cash') {
    await paymentGateway.authorizeHold({
      deliveryId: delivery.id,
      amountKobo: quote.totalKobo,
      method: draft.method,
    });
  }

  const { error: paymentError } = await supabase.from('payments').insert({
    delivery_id: delivery.id,
    method: draft.method,
    status: 'hold',
    amount: quote.totalKobo,
  });

  if (paymentError) {
    // Don't leave an unpaid 'pending' delivery in the rider feed. Customers
    // can't delete deliveries under RLS, but they can cancel their own.
    await supabase.from('deliveries').update({ status: 'cancelled' }).eq('id', delivery.id);
    throw paymentError;
  }

  return delivery.id;
}
