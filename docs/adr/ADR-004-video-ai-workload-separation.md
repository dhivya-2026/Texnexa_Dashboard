# ADR-004: Separation of Video Processing & AI/CV Workloads from Edge Functions

- **Status:** Accepted
- **Date:** 2026-12-31

## Context
Video upload, FFmpeg frame extraction, transcoding/thumbnailing, and computer vision (CV) inference are CPU/GPU-heavy, memory-intensive, and long-running operations. Supabase Edge Functions and standard Next.js serverless routes have strict CPU, memory, and execution-time constraints and do not provide FFmpeg/GPU runtimes.

## Decision
Decompose the Video & AI pipeline into independent, loosely coupled layers:

1. **Browser Client:** Uploads directly to **private Supabase Storage** using a short-lived signed upload URL (never routing large video binaries through Next.js API bodies or Edge Functions, and never storing video binaries in PostgreSQL).
2. **Supabase Edge Functions (Control Plane):**
   - `media-upload-init`: Authenticates caller, checks factory RBAC, validates metadata/mime/size via Zod, inserts `media_assets` (`pending_upload`), returns signed upload URL scoped to `{org_id}/{factory_id}/{asset_id}/original.{ext}`.
   - `media-upload-complete`: Verifies object exists in storage, records checksum/bytes, transitions asset to `uploaded`, enqueues a `processing_jobs` row (`queued`).
   - `worker-callback`: Verifies HMAC/service-token signature, enforces valid job state machine transitions, persists `extracted_frames` metadata and versioned `ai_detections`, updates `processing_jobs` progress (broadcast via Supabase Realtime).
3. **Independent Media Worker (Provider-Agnostic):** Consumes `processing_jobs` via a clean claim/lease/heartbeat/retry contract; downloads video via short-lived signed URL; runs **FFmpeg/FFprobe** for metadata probing, keyframe extraction, and proxy clips; uploads derived frames to private buckets; reports completion via `worker-callback`.
4. **Independent AI/CV Inference Service (Provider-Agnostic):** Invoked asynchronously by the media worker or orchestrator through a versioned HTTP/Queue interface. Supports model replacement, A/B shadow evaluation, and strict version tagging.

## Consequences
- **Positive:** Zero serverless timeout/body-limit bottlenecks; FFmpeg and GPU dependencies stay out of the web app; worker hosting remains interchangeable (containers, Cloud Run, Fly, Modal, RunPod, EC2, Vercel Daemons, etc.).
- **Negative:** Requires authenticated callback contracts, idempotency keys, retry/dead-letter handling, and separate observability for workers.
