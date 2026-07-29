import { createSupabaseClient, type SupabaseClient } from "@lovely/shared";

// Lazily created so importing this module doesn't throw while env is unset
// (Phase 0). Real keys land in Phase 1.
let client: SupabaseClient | undefined;

export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createSupabaseClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
    );
  }
  return client;
}
