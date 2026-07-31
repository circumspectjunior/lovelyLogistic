import { createSupabaseClient, type LovelyClient } from "@lovely/shared";

// Lazily created so importing this module doesn't throw while env is unset.
let client: LovelyClient | undefined;

export function getSupabase(): LovelyClient {
  if (!client) {
    client = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    );
  }
  return client;
}
