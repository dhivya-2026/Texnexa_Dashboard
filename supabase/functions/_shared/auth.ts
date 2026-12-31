// Shared authentication & HMAC webhook verification helpers for Edge Functions.

const MAX_SIGNATURE_SKEW_SECONDS = 300;

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

/**
 * Constant-time HMAC-SHA256 verification for independent media/CV worker callbacks.
 * Expects headers:
 *   X-TexNexa-Timestamp: Unix epoch seconds
 *   X-TexNexa-Signature: hex(HMAC_SHA256(secret, `${timestamp}.${rawBody}`))
 */
export async function verifyWorkerHmac(
  rawBody: string,
  timestampHeader: string | null,
  signatureHeader: string | null,
  secret: string,
): Promise<boolean> {
  if (!timestampHeader || !signatureHeader || !secret) return false;
  const timestampSec = Number(timestampHeader);
  if (!Number.isFinite(timestampSec)) return false;

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestampSec) > MAX_SIGNATURE_SKEW_SECONDS) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestampHeader}.${rawBody}`));
  const expectedHex = Array.from(new Uint8Array(signed))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  if (expectedHex.length !== signatureHeader.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expectedHex.length; i += 1) {
    mismatch |= expectedHex.charCodeAt(i) ^ signatureHeader.charCodeAt(i);
  }
  return mismatch === 0;
}
