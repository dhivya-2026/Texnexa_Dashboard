import { NextResponse } from "next/server";
import { isSupabasePublicConfigured } from "@/lib/env";

/**
 * Node.js runtime readiness endpoint.
 * Reports ONLY boolean configuration flags — never exposes secrets or URLs.
 */
export async function GET() {
  const supabaseConfigured = isSupabasePublicConfigured();
  const serviceRoleConfigured = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
  const workerConfigured = Boolean(
    process.env.WORKER_DISPATCH_URL?.trim() && process.env.WORKER_CALLBACK_HMAC_SECRET?.trim(),
  );
  const aiConfigured = Boolean(process.env.AI_INFERENCE_API_URL?.trim());

  return NextResponse.json(
    {
      service: "texnexa-dashboard",
      stage: "stage-2-foundation",
      architecture: "serverless-nextjs-supabase",
      status: "ok",
      readiness: {
        supabaseConfigured,
        serviceRoleConfigured,
        storageConfigured: supabaseConfigured && serviceRoleConfigured,
        workerConfigured,
        aiConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
