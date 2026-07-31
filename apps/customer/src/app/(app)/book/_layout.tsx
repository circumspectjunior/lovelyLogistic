import { Stack } from 'expo-router';

import { BookingDraftProvider } from '@/contexts/booking-draft';

export default function BookLayout() {
  // One draft per booking session: mounting the flow starts a fresh draft,
  // and it's discarded when the customer leaves the flow.
  return (
    <BookingDraftProvider>
      <Stack>
        <Stack.Screen name="pickup" options={{ title: 'Pickup' }} />
        <Stack.Screen name="dropoff" options={{ title: 'Dropoff' }} />
        <Stack.Screen name="details" options={{ title: 'Package' }} />
        <Stack.Screen name="quote" options={{ title: 'Price' }} />
        <Stack.Screen name="payment" options={{ title: 'Payment' }} />
      </Stack>
    </BookingDraftProvider>
  );
}
