# ADR-005: Strict Separation of AI Predictions & Human Verification Records

- **Status:** Accepted
- **Date:** 2026-12-31

## Context
In industrial quality inspection and predictive maintenance, conflating automated model output with confirmed operational facts erodes operator trust, corrupts audit trails, and contaminates retraining datasets.

## Decision
1. Store raw model outputs in immutable, versioned tables:
   - `ai_detections` (references `media_asset_id`, `extracted_frame_id`, `model_version_id`, `defect_category_id`, `bounding_box` JSONB, `video_timestamp_ms`, `confidence`, `severity_estimate`, `raw_output_ref`).
   - `predictive_assessments` (references `machine_id` / `process_id`, `model_version_id`, `condition_label`, `confidence`, `evidence`, `limitations`, `recommended_investigation`, `is_validated_model`).
2. Store human decisions separately in `verification_decisions`:
   - References `ai_detection_id` (nullable for manually logged defects), `verified_by`, `decision` (`confirmed`, `rejected`, `reclassified`, `needs_review`), `verified_defect_category_id`, `verified_severity`, `notes`, `verified_at`.
3. Never overwrite or mutate an AI prediction record when a human reclassifies or rejects it.
4. Restrict `predictive_assessments` visibility in the UI to models marked `deployment_status = 'validated_production'` (or explicitly badged `Demo`/`Unvalidated` in non-production environments).

## Consequences
- **Positive:** Full traceability, precision/recall feedback loop for future model retraining, clear legal/quality audit history.
- **Negative:** Queries calculating confirmed defect counts must explicitly join/aggregate `verification_decisions` instead of reading raw `ai_detections`.
