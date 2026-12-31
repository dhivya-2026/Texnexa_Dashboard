// Structured JSON error envelope (never leaks raw SQL errors or secrets).

export function jsonResponse(body: unknown, status: number, corsHeaders: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

export function errorResponse(
  code: string,
  message: string,
  status: number,
  corsHeaders: HeadersInit,
  requestId: string = crypto.randomUUID(),
): Response {
  return jsonResponse({ error: { code, message, requestId } }, status, corsHeaders);
}
