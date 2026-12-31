// Edge Function scaffold: media-upload-complete
// Purpose: Verify object existence & byte size inside private Supabase Storage,
// update `media_assets.status` to `uploaded`, and enqueue a `processing_jobs` row (`queued`).
// Stage 2 status: Architecture scaffold — heavy FFmpeg/CV execution stays outside Edge Functions.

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
    "media-upload-complete scaffold is ready; provision Supabase project and complete Stage 5 wiring.",
    501,
    cors,
  );
});
