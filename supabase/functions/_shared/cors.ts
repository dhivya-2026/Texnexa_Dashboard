// Shared CORS utility for TexNexa Supabase Edge Functions.
// Restricts origin strictly to configured DASHBOARD_ORIGIN (no wildcard in production).

export function buildCorsHeaders(req: Request): HeadersInit {
  const allowedOrigin = Deno.env.get("DASHBOARD_ORIGIN") ?? "";
  const requestOrigin = req.headers.get("origin") ?? "";
  const origin = allowedOrigin && requestOrigin === allowedOrigin ? allowedOrigin : allowedOrigin || "null";

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-texnexa-timestamp, x-texnexa-signature",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
