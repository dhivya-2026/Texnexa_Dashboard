# TexNexa — Storage, Edge Functions & Async Worker Architecture

## 1. Private Object Storage Adapter

All videos, images, extracted frames, defect evidence crops, and exported reports reside in **private Supabase Storage buckets** (never stored as blobs in PostgreSQL, never public).

### Bucket Layout

| Env Key | Default Bucket Name | Contents | Retention Guidance |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_BUCKET_RAW_VIDEOS` | `texnexa-raw-videos` | Original uploaded factory inspection videos (MP4/MOV/WEBM) | Configurable per org (e.g., 30–180 days, cold archive option) |
| `NEXT_PUBLIC_SUPABASE_BUCKET_IMAGES` | `texnexa-inspection-images` | High-res still fabric/garment inspection photos | Configurable per org |
| `NEXT_PUBLIC_SUPABASE_BUCKET_FRAMES` | `texnexa-derived-frames` | FFmpeg-extracted keyframes & thumbnails | Tied to parent video / audit policy |
| `NEXT_PUBLIC_SUPABASE_BUCKET_EVIDENCE` | `texnexa-evidence` | Annotated defect crops & verification attachments | Retain per quality audit compliance |
| `NEXT_PUBLIC_SUPABASE_BUCKET_REPORTS` | `texnexa-reports` | Generated PDF/CSV/JSON inspection & analytics reports | Configurable per org |

### Adapter Abstraction (`src/server/adapters/storage.ts`)

Application code consumes the `StorageAdapter` interface rather than calling Supabase Storage directly:
- `buildTenantObjectPath({ organisationId, factoryId, resourceId, filename })` — enforces canonical tenant prefixing and sanitizes filenames (prevents path traversal).
- `createSignedUploadIntent(input)` — issues short-lived signed upload URLs after RBAC validation.
- `createSignedReadUrl(input)` — issues short-lived read URLs (e.g., 60–300 s TTL) for playback/evidence.
- `verifyObjectExists(input)` — confirms upload completion and byte size before queuing processing.
- `deleteObject(input)` — retention/cleanup operations with audit record.

Implementations:
- `SupabaseStorageAdapter` (`src/server/adapters/supabase-storage.ts`) — wired to private Supabase buckets when configured.
- `UnconfiguredStorageAdapter` (`src/server/adapters/unconfigured-storage.ts`) — honest fallback returning typed `STORAGE_NOT_CONFIGURED` errors before Stage 5 provisioning.

## 2. Video & AI Processing Workflow

```mermaid
sequenceDiagram
    participant UI as Dashboard Browser
    participant EF as Edge Function (Control Plane)
    participant DB as Supabase Postgres + RLS
    participant ST as Supabase Storage (Private)
    participant WK as Async Media Worker (FFmpeg)
    participant AI as AI/CV Inference Service

    UI->>EF: POST media-upload-init (JWT + context metadata)
    EF->>DB: Verify factory access + insert media_assets (pending_upload)
    EF->>ST: Create signed upload URL (tenant path)
    EF-->>UI: assetId + signedUploadUrl + objectPath
    UI->>ST: Direct upload (binary never hits Next.js / Edge Fn)
    UI->>EF: POST media-upload-complete (assetId, checksum, size)
    EF->>ST: Verify object exists & size matches policy
    EF->>DB: Mark uploaded + insert processing_jobs (queued)
    WK->>DB: Lease queued job (service_role RPC, SKIP LOCKED)
    WK->>ST: Download original via short-lived signed URL
    WK->>WK: FFprobe metadata + FFmpeg frame extraction
    WK->>ST: Upload derived frames & thumbnails
    WK->>AI: Submit frame batch + model policy
    AI-->>WK: Versioned detections + confidence + limitations
    WK->>EF: POST worker-callback (HMAC-signed payload)
    EF->>DB: Validate state transition, write extracted_frames + ai_detections
    DB-->>UI: Realtime update on processing_jobs / notifications
```

## 3. Provider-Independent Worker Contract

The background worker contract (`src/lib/contracts/worker.ts`) is **infrastructure-agnostic**. It can run later on any container runtime (Cloud Run, Fly.io, AWS ECS/Fargate, GPU VM, Modal, RunPod, Kubernetes, or Docker on-premise) without altering the database schema or dashboard UI.

### Required Worker Guarantees
- **Idempotency:** Every callback includes an `idempotencyKey`; duplicate retries safely no-op.
- **Job Leasing & Heartbeat:** Jobs transition `queued → leased → running → completed | retry_scheduled | failed | dead_letter`. Lease expiry allows automatic crash recovery.
- **Bounded Retries:** Configurable `max_attempts` (default `3`) with exponential backoff.
- **Signed Callbacks:** Requests to `worker-callback` must carry an `X-TexNexa-Signature` HMAC-SHA256 header computed over `timestamp.rawBody` using `WORKER_CALLBACK_HMAC_SECRET`, rejecting stale timestamps (> 5 min).
- **Minimal Data Retention:** Worker deletes local temporary video files immediately after job completion or failure.
- **Python Version Note:** Host Python `3.14.3` is installed locally; for CV/FFmpeg worker containers in Stage 4–5, pin Python **3.11 or 3.12** until PyTorch/OpenCV wheels stabilize on 3.14.
