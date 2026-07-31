import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/contexts/auth';

export default function AppLayout() {
  const { session } = useAuth();

  // Booking is tied to auth.uid() by RLS — no session, no app.
  if (!session) return <Redirect href="/sign-in" />;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="orders" options={{ title: 'Your orders' }} />
      <Stack.Screen name="book" options={{ headerShown: false }} />
      <Stack.Screen name="order/[id]" options={{ title: 'Delivery' }} />
    </Stack>
  );
}
