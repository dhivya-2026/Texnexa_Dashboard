// Edge Function scaffold: worker-callback
// Purpose: Accept HMAC-signed completion/progress payloads from independent FFmpeg & CV workers.
// Enforces valid job state transitions, writes `extracted_frames` and immutable `ai_detections`
// with `model_version_id`, and leaves `verification_decisions` strictly separate.

import { buildCorsHeaders } from "../_shared/cors.ts";
import { errorResponse } from "../_shared/errors.ts";
import { verifyWorkerHmac } from "../_shared/auth.ts";

Deno.serve(async (req: Request) => {
  const cors = buildCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return errorResponse("METHOD_NOT_ALLOWED", "Use POST.", 405, cors);

  const secret = Deno.env.get("WORKER_CALLBACK_HMAC_SECRET") ?? "";
  if (!secret) {
    return errorResponse("NOT_CONFIGURED", "WORKER_CALLBACK_HMAC_SECRET is not configured.", 501, cors);
  }

  const rawBody = await req.text();
  const valid = await verifyWorkerHmac(
    rawBody,
    req.headers.get("x-texnexa-timestamp"),
    req.headers.get("x-texnexa-signature"),
    secret,
  );
  if (!valid) return errorResponse("INVALID_SIGNATURE", "HMAC signature check failed.", 401, cors);

  return errorResponse(
    "NOT_CONFIGURED",
    "worker-callback HMAC verification succeeded; database persistence wiring pending Stage 5.",
    501,
    cors,
  );
});
