# TexNexa — Independent Async Media & AI Worker Specification

**Status:** Architecture specification only (Stage 2). Worker compute provider is intentionally **uncommitted** until Stage 4–5 deployment requirements are confirmed.

## Separation Boundary
- **Do NOT run FFmpeg, frame extraction, transcoding, or CV inference inside Next.js serverless routes or Supabase Edge Functions.**
- Media workers run as independent, containerized processes (e.g., Cloud Run Jobs, Fly Machines, AWS ECS/Fargate, GPU VMs, Modal, RunPod, Kubernetes, or on-premise Docker).
- AI/CV inference runs behind a replaceable HTTP/queue contract (see `src/server/adapters/ai-provider.ts`).

## Expected Worker Pipeline
1. Poll or receive dispatch for a `queued` row in `public.processing_jobs` using an idempotent lease (`status = 'leased'`, `lease_expires_at = now() + interval '5 min'`).
2. Emit periodic heartbeats while running.
3. Obtain a short-lived signed read URL for the original video in private `texnexa-raw-videos`.
4. Probe duration, FPS, resolution, and codec via `ffprobe`; extract keyframes via `ffmpeg`.
5. Upload derived frames to private `texnexa-derived-frames` under `{org_id}/{factory_id}/{asset_id}/frames/...`.
6. Invoke configured AI/CV inference service with batch frames and approved `model_version_id`.
7. POST HMAC-signed `WorkerCallbackPayload` (`src/lib/contracts/worker.ts`) to Supabase Edge Function `worker-callback`.
8. Delete local scratch video files immediately in a `finally` block.

## Runtime Recommendation
- Include `ffmpeg` and `ffprobe` in the worker container image.
- For Python CV workloads, pin **Python 3.11 or 3.12** (host machine has Python 3.14.3, where several ML/CV binary wheels still lag).
