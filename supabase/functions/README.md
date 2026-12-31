# TexNexa — Supabase Edge Functions

Stage 2 structural scaffolds for lightweight control-plane functions only.
**Do NOT run FFmpeg, transcoding, or AI/CV inference inside Edge Functions.**

- `_shared/` — CORS allowlist, JWT/HMAC auth helpers, structured error envelope, env access.
- `media-upload-init/` — Validate factory access + metadata, create pending `media_assets` row, return signed upload URL intent.
- `media-upload-complete/` — Verify uploaded object in private bucket, persist checksum/size, enqueue `processing_jobs`.
- `worker-callback/` — Verify HMAC signature from independent FFmpeg/CV workers, persist `extracted_frames` & immutable `ai_detections`, update job state.
- `inspection-report-export/` — Orchestrate private inspection report generation & short-lived signed read URL.

These functions are **not deployed** yet. See [edge-functions.md](../../docs/edge-functions.md).
