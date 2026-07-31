import type { CustomerAddress } from '@lovely/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { LocationForm } from '@/components/booking/location-form';
import { Screen } from '@/components/ui/screen';
import { useBookingDraft, type BookingLocation } from '@/contexts/booking-draft';
import { getSupabase } from '@/lib/supabase';

function toLocation(a: CustomerAddress): BookingLocation {
  return {
    line: a.line,
    lat: a.lat,
    lng: a.lng,
    contactName: a.contact_name ?? '',
    contactPhone: a.contact_phone ?? '',
    notes: a.notes ?? '',
  };
}

export default function PickupScreen() {
  const router = useRouter();
  const { draft, setPickup } = useBookingDraft();
  const { addressId } = useLocalSearchParams<{ addressId?: string }>();
  const [saved, setSaved] = useState<CustomerAddress[]>([]);
  const [prefill, setPrefill] = useState<BookingLocation | null>(draft.pickup);

  useEffect(() => {
    let active = true;
    getSupabase()
      .from('customer_addresses')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active || !data) return;
        setSaved(data);
        // If arriving from a "recent address" tap, prefill from it (unless the
        // draft already carries an edited pickup).
        if (addressId && !draft.pickup) {
          const match = data.find((a) => a.id === addressId);
          if (match) setPrefill(toLocation(match));
        }
      });
    return () => {
      active = false;
    };
  }, [addressId, draft.pickup]);

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Where should the rider collect the package?
      </ThemedText>
      <LocationForm
        submitLabel="Continue to dropoff"
        initial={prefill}
        savedAddresses={saved}
        onSubmit={(location) => {
          setPickup(location);
          router.push('/book/dropoff');
        }}
      />
    </Screen>
  );
}
