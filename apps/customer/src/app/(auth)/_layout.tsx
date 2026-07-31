import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/contexts/auth';

export default function AuthLayout() {
  const { session } = useAuth();

  // Already signed in — skip the auth stack entirely.
  if (session) return <Redirect href="/" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
