import { createBrowserClient } from "@supabase/ssr";
import { isSupabasePublicConfigured, publicEnv } from "@/lib/env";

/**
 * Browser-safe Supabase client using ONLY the publishable anon key.
 * All data access is strictly enforced by PostgreSQL Row Level Security (RLS).
 * Returns null when Supabase environment variables are not configured yet.
 */
export function createSupabaseBrowserClient() {
  if (!isSupabasePublicConfigured()) {
    return null;
  }
  return createBrowserClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
