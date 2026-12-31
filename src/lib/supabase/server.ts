import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabasePublicConfigured, publicEnv } from "@/lib/env";

/**
 * Server Component / Route Handler Supabase client (RLS-scoped via caller JWT cookie).
 * NEVER uses SUPABASE_SERVICE_ROLE_KEY.
 * Returns null when Supabase environment variables are not configured yet.
 */
export async function createSupabaseServerClient() {
  if (!isSupabasePublicConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Ignored inside Server Components (read-only cookie store).
            // Token refresh writes are handled by src/proxy.ts.
          }
        },
      },
    },
  );
}
