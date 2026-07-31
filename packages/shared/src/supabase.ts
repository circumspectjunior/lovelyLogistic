import {
  createClient,
  type SupabaseClient,
  type SupabaseClientOptions,
} from "@supabase/supabase-js";
import type { Database } from "./database.types";

/** Supabase client typed against the generated Lovely Logistics schema. */
export type LovelyClient = SupabaseClient<Database>;

type AuthOptions = NonNullable<SupabaseClientOptions<"public">["auth"]>;

/**
 * Typed Supabase client factory shared across all three apps.
 * Pass the URL and anon key from each app's own env config
 * (Expo: EXPO_PUBLIC_*, Next.js: NEXT_PUBLIC_*).
 *
 * `authOptions` lets each platform supply its own session storage: React
 * Native needs an AsyncStorage adapter and `detectSessionInUrl: false`, while
 * the web apps can rely on the browser defaults.
 */
export function createSupabaseClient(
  url: string,
  anonKey: string,
  authOptions?: AuthOptions,
): LovelyClient {
  if (!url || !anonKey) {
    throw new Error(
      "createSupabaseClient: missing Supabase url or anon key. Check your env config.",
    );
  }
  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      ...authOptions,
    },
  });
}

export type { SupabaseClient };
