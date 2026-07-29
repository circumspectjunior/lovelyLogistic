import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Typed Supabase client factory shared across all three apps.
 * Pass the URL and anon key from each app's own env config
 * (Expo: EXPO_PUBLIC_*, Next.js: NEXT_PUBLIC_*).
 */
export function createSupabaseClient(url: string, anonKey: string): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "createSupabaseClient: missing Supabase url or anon key. Check your env config.",
    );
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

export type { SupabaseClient };
