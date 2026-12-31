// Edge Function scaffold: inspection-report-export
// Purpose: Orchestrate export of a verified inspection report into private `texnexa-reports` bucket
// and return a short-lived signed read URL. Never exposes unrestricted public URLs.

import { buildCorsHeaders } from "../_shared/cors.ts";
import { errorResponse } from "../_shared/errors.ts";
import { extractBearerToken } from "../_shared/auth.ts";

Deno.serve(async (req: Request) => {
  const cors = buildCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return errorResponse("METHOD_NOT_ALLOWED", "Use POST.", 405, cors);

  const token = extractBearerToken(req);
  if (!token) return errorResponse("UNAUTHENTICATED", "Missing Bearer JWT.", 401, cors);

  return errorResponse(
    "NOT_CONFIGURED",
    "inspection-report-export scaffold is ready; provision Supabase project and complete Stage 5 wiring.",
    501,
    cors,
  );
});
