# TexNexa — API & Domain Contracts (Stage 2)

## 1. Existing Next.js Route Handlers

| Method | Path | Runtime | Auth | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | Node.js | Public | Reports app version, stage, and boolean configuration readiness (`supabaseConfigured`, `storageConfigured`, `workerConfigured`, `aiConfigured`). Never exposes secrets. |
| `GET` | `/auth/callback` | Node.js | Public (PKCE code) | Exchanges Supabase Auth PKCE `code` for session cookies with strict same-origin relative redirect validation. |

## 2. Planned Control-Plane Contracts (Supabase Edge Functions)

Defined in `src/lib/contracts/` with **Zod** validation schemas:

### `POST /functions/v1/media-upload-init`
- Input: `{ organisationId, factoryId, departmentId?, processId?, machineId?, inspectionSessionId?, kind, fileName, mimeType, fileSizeBytes, shift?, recordedAt?, batchRef? }`
- Output: `{ assetId, bucket, objectPath, signedUploadUrl, expiresInSeconds }`

### `POST /functions/v1/media-upload-complete`
- Input: `{ assetId, sha256Checksum?, actualSizeBytes }`
- Output: `{ assetId, status, jobId?, jobStatus? }`

### `POST /functions/v1/worker-callback`
- Auth header: `X-TexNexa-Timestamp`, `X-TexNexa-Signature` (HMAC-SHA256)
- Input: `WorkerCallbackPayload` (`src/lib/contracts/worker.ts`)
- Transitions: `running | completed | retry_scheduled | failed | dead_letter`
- Side effects: Upserts `extracted_frames`, inserts immutable `ai_detections` referencing `model_version_id`, updates `processing_jobs`.

### `POST /functions/v1/inspection-report-export`
- Input: `{ organisationId, factoryId, inspectionSessionId, format: "pdf" | "csv" | "json" }`
- Output: `{ reportAssetId, signedReadUrl, expiresInSeconds }`

## 3. Standard Error Envelope

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Caller does not have permission for this factory resource.",
    "requestId": "req_01j..."
  }
}
```

## 4. Shared Provenance Enum (`DataStatus`)

`live | delayed | offline | demo | estimated | unavailable`
