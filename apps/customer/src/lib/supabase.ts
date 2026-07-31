import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSupabaseClient, type LovelyClient } from '@lovely/shared';

// Lazily created so importing this module doesn't throw while env is unset.
let client: LovelyClient | undefined;

export function getSupabase(): LovelyClient {
  if (!client) {
    client = createSupabaseClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
      {
        // React Native has no localStorage; persist the session via AsyncStorage
        // and never try to parse a session out of a URL (that's a web concern).
        storage: AsyncStorage,
        detectSessionInUrl: false,
      },
    );
  }
  return client;
}
