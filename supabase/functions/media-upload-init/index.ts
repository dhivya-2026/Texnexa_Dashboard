// Edge Function scaffold: media-upload-init
// Purpose: Authenticate caller, enforce factory RBAC via RLS, validate video/image metadata,
// register a `media_assets` row (`pending_upload`), and issue a short-lived signed upload URL
// pointing to private Supabase Storage (`{org_id}/{factory_id}/{asset_id}/{sanitized_name}`).
// Stage 2 status: Architecture scaffold — wire `@supabase/supabase-js` once Supabase is linked.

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
    "media-upload-init scaffold is ready; provision Supabase project and complete Stage 5 wiring.",
    501,
    cors,
  );
});
