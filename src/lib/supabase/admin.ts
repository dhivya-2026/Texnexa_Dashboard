import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";

/**
 * STRICTLY SERVER-ONLY Supabase service-role client.
 * `import "server-only"` triggers a build error if accidentally imported in Client Components.
 * Use ONLY for tightly scoped administrative tasks or verified worker callbacks.
 * Ordinary user requests MUST use `createSupabaseServerClient()` so RLS applies.
 */
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const url = publicEnv.NEXT_PUBLIC_SUPABASE_URL.trim();

  if (!url || !serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL is not configured.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
