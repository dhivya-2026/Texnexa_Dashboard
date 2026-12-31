-- =============================================================================
-- Migration 003: Operations, Quality, Video Intelligence, AI, Alerts & Integrations
-- Strictly separates AI predictions from human verification records.
-- No binary media blobs stored in PostgreSQL — metadata & private paths only.
-- =============================================================================

-- 1. Production Records (process-specific metrics live inside `metrics` jsonb)
CREATE TABLE public.production_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  process_id uuid NOT NULL,
  production_line_id uuid,
  machine_id uuid,
  shift public.shift_code NOT NULL DEFAULT 'general',
  production_order_ref text,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL CHECK (period_end > period_start),
  planned_output numeric(18, 4),
  actual_output numeric(18, 4),
  output_unit text NOT NULL,
  rework_qty numeric(18, 4) DEFAULT 0,
  waste_qty numeric(18, 4) DEFAULT 0,
  downtime_minutes numeric(12, 2) DEFAULT 0,
  efficiency_pct numeric(6, 2) CHECK (efficiency_pct IS NULL OR (efficiency_pct >= 0 AND efficiency_pct <= 200)),
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  source_ref text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, process_id)
    REFERENCES public.manufacturing_processes (organisation_id, factory_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id, production_line_id)
    REFERENCES public.production_lines (organisation_id, factory_id, id) ON DELETE SET NULL,
  FOREIGN KEY (organisation_id, factory_id, machine_id)
    REFERENCES public.machines (organisation_id, factory_id, id) ON DELETE SET NULL
);

CREATE INDEX idx_production_factory_time ON public.production_records (organisation_id, factory_id, period_start DESC);
CREATE INDEX idx_production_process_time ON public.production_records (process_id, period_start DESC);

-- 2. Sensor Observations (time-series; consider partitioning or Timescale when volume grows)
CREATE TABLE public.sensor_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  machine_id uuid NOT NULL,
  sensor_key text NOT NULL,
  observed_at timestamptz NOT NULL,
  numeric_value double precision,
  text_value text,
  unit text,
  quality_flag text NOT NULL DEFAULT 'ok' CHECK (quality_flag IN ('ok', 'suspect', 'bad', 'missing')),
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  ingested_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, machine_id)
    REFERENCES public.machines (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_sensor_machine_key_time ON public.sensor_observations (machine_id, sensor_key, observed_at DESC);
CREATE INDEX idx_sensor_org_factory_time ON public.sensor_observations (organisation_id, factory_id, observed_at DESC);

-- 3. Machine Events & Maintenance History
CREATE TABLE public.machine_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  machine_id uuid NOT NULL,
  event_type text NOT NULL,
  severity public.alert_severity NOT NULL DEFAULT 'info',
  started_at timestamptz NOT NULL,
  ended_at timestamptz,
  duration_minutes numeric(12, 2),
  description text,
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, machine_id)
    REFERENCES public.machines (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_machine_events_machine_time ON public.machine_events (machine_id, started_at DESC);

CREATE TABLE public.maintenance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  machine_id uuid NOT NULL,
  maintenance_type text NOT NULL CHECK (maintenance_type IN ('preventive', 'corrective', 'predictive', 'inspection')),
  summary text NOT NULL,
  notes text,
  performed_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  scheduled_at timestamptz,
  completed_at timestamptz,
  downtime_minutes numeric(12, 2),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, machine_id)
    REFERENCES public.machines (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_maintenance_machine ON public.maintenance_records (machine_id, created_at DESC);

CREATE TRIGGER trg_maintenance_updated_at
  BEFORE UPDATE ON public.maintenance_records
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 4. Defect Catalogue (configurable per organisation)
CREATE TABLE public.defect_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  process_catalog_code text REFERENCES public.process_catalog (code) ON DELETE SET NULL,
  default_severity public.defect_severity NOT NULL DEFAULT 'unclassified',
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organisation_id, code)
);

-- 5. AI Model Registry, Model Versions & Datasets
CREATE TABLE public.model_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid REFERENCES public.organisations (id) ON DELETE CASCADE, -- NULL = global platform model
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  task_type text NOT NULL CHECK (task_type IN ('defect_detection', 'defect_classification', 'anomaly_detection', 'rul_estimation', 'other')),
  process_catalog_code text REFERENCES public.process_catalog (code) ON DELETE SET NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.model_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.model_registry (id) ON DELETE CASCADE,
  version_tag text NOT NULL,
  provider_name text NOT NULL,
  deployment_status public.model_status NOT NULL DEFAULT 'draft',
  evaluation_metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  known_limitations text,
  validated_at timestamptz,
  validated_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (model_id, version_tag)
);

CREATE TABLE public.datasets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE CASCADE,
  name text NOT NULL,
  version_tag text NOT NULL,
  process_catalog_code text REFERENCES public.process_catalog (code) ON DELETE SET NULL,
  annotation_status text NOT NULL DEFAULT 'draft',
  verification_status text NOT NULL DEFAULT 'unverified',
  item_count integer NOT NULL DEFAULT 0 CHECK (item_count >= 0),
  quality_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organisation_id, name, version_tag)
);

CREATE TRIGGER trg_datasets_updated_at
  BEFORE UPDATE ON public.datasets
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 6. Inspection Sessions
CREATE TABLE public.inspection_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  department_id uuid,
  process_id uuid,
  production_line_id uuid,
  machine_id uuid,
  session_code text NOT NULL,
  inspection_mode text NOT NULL CHECK (inspection_mode IN ('video', 'image', 'manual', 'hybrid')),
  shift public.shift_code DEFAULT 'general',
  batch_or_order_ref text,
  material_ref text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'pending_verification', 'completed', 'cancelled')),
  started_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  completed_at timestamptz,
  created_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id, department_id)
    REFERENCES public.departments (organisation_id, factory_id, id) ON DELETE SET NULL,
  FOREIGN KEY (organisation_id, factory_id, process_id)
    REFERENCES public.manufacturing_processes (organisation_id, factory_id, id) ON DELETE SET NULL,
  FOREIGN KEY (organisation_id, factory_id, production_line_id)
    REFERENCES public.production_lines (organisation_id, factory_id, id) ON DELETE SET NULL,
  FOREIGN KEY (organisation_id, factory_id, machine_id)
    REFERENCES public.machines (organisation_id, factory_id, id) ON DELETE SET NULL,
  UNIQUE (factory_id, session_code),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_inspections_org_factory ON public.inspection_sessions (organisation_id, factory_id, started_at DESC);

CREATE TRIGGER trg_inspections_updated_at
  BEFORE UPDATE ON public.inspection_sessions
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 7. Private Media Assets (videos, images, frames, evidence crops, reports)
CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  department_id uuid,
  process_id uuid,
  production_line_id uuid,
  machine_id uuid,
  inspection_session_id uuid,
  kind public.media_kind NOT NULL,
  bucket_name text NOT NULL,
  object_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes >= 0),
  sha256_checksum text,
  duration_ms integer,
  width_px integer,
  height_px integer,
  fps numeric(8, 3),
  shift public.shift_code,
  batch_or_order_ref text,
  recorded_at timestamptz,
  retention_until timestamptz,
  status public.media_status NOT NULL DEFAULT 'pending_upload',
  uploaded_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id, inspection_session_id)
    REFERENCES public.inspection_sessions (organisation_id, factory_id, id) ON DELETE SET NULL,
  UNIQUE (bucket_name, object_path),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_media_assets_org_factory ON public.media_assets (organisation_id, factory_id, created_at DESC);
CREATE INDEX idx_media_assets_session ON public.media_assets (inspection_session_id);
CREATE INDEX idx_media_assets_status ON public.media_assets (factory_id, status);

CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 8. Asynchronous Processing Jobs (claimed by external FFmpeg/CV workers)
CREATE TABLE public.processing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  media_asset_id uuid REFERENCES public.media_assets (id) ON DELETE CASCADE,
  job_type public.job_type NOT NULL,
  status public.job_status NOT NULL DEFAULT 'queued',
  priority smallint NOT NULL DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  progress_pct smallint NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  attempt_count integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 3,
  idempotency_key text NOT NULL UNIQUE,
  worker_id text,
  lease_expires_at timestamptz,
  heartbeat_at timestamptz,
  next_retry_at timestamptz,
  input_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  result_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_code text,
  error_message text,
  queued_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_jobs_queue_poll ON public.processing_jobs (status, priority, next_retry_at, created_at);
CREATE INDEX idx_jobs_org_factory ON public.processing_jobs (organisation_id, factory_id, created_at DESC);

CREATE TRIGGER trg_processing_jobs_updated_at
  BEFORE UPDATE ON public.processing_jobs
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 9. Extracted Video Frames
CREATE TABLE public.extracted_frames (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  source_media_asset_id uuid NOT NULL,
  frame_media_asset_id uuid REFERENCES public.media_assets (id) ON DELETE SET NULL,
  frame_index integer NOT NULL CHECK (frame_index >= 0),
  video_timestamp_ms integer NOT NULL CHECK (video_timestamp_ms >= 0),
  width_px integer,
  height_px integer,
  extraction_job_id uuid REFERENCES public.processing_jobs (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, source_media_asset_id)
    REFERENCES public.media_assets (organisation_id, factory_id, id) ON DELETE CASCADE,
  UNIQUE (source_media_asset_id, frame_index),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_frames_source_ts ON public.extracted_frames (source_media_asset_id, video_timestamp_ms);

-- 10. AI Detections (IMMUTABLE model predictions — NEVER overwritten by humans)
CREATE TABLE public.ai_detections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  inspection_session_id uuid,
  media_asset_id uuid NOT NULL,
  extracted_frame_id uuid REFERENCES public.extracted_frames (id) ON DELETE SET NULL,
  evidence_media_asset_id uuid REFERENCES public.media_assets (id) ON DELETE SET NULL,
  model_version_id uuid NOT NULL REFERENCES public.model_versions (id) ON DELETE RESTRICT,
  predicted_defect_category_id uuid REFERENCES public.defect_catalog (id) ON DELETE SET NULL,
  predicted_label text NOT NULL,
  confidence numeric(5, 4) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  predicted_severity public.defect_severity NOT NULL DEFAULT 'unclassified',
  video_timestamp_ms integer CHECK (video_timestamp_ms IS NULL OR video_timestamp_ms >= 0),
  bounding_box jsonb, -- e.g. {"x":0.12,"y":0.34,"w":0.08,"h":0.11,"coord_space":"normalized"}
  inference_job_id uuid REFERENCES public.processing_jobs (id) ON DELETE SET NULL,
  raw_output jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, media_asset_id)
    REFERENCES public.media_assets (organisation_id, factory_id, id) ON DELETE CASCADE,
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_ai_detections_media_ts ON public.ai_detections (media_asset_id, video_timestamp_ms);
CREATE INDEX idx_ai_detections_org_factory ON public.ai_detections (organisation_id, factory_id, created_at DESC);

-- 11. Human Verification Decisions (STRICTLY separate from AI predictions)
CREATE TABLE public.verification_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  ai_detection_id uuid,
  inspection_session_id uuid,
  decision public.verification_status NOT NULL,
  verified_defect_category_id uuid REFERENCES public.defect_catalog (id) ON DELETE SET NULL,
  verified_severity public.defect_severity,
  notes text,
  verified_by uuid NOT NULL REFERENCES auth.users (id) ON DELETE RESTRICT,
  verified_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id, ai_detection_id)
    REFERENCES public.ai_detections (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_verifications_detection ON public.verification_decisions (ai_detection_id, verified_at DESC);
CREATE INDEX idx_verifications_org_factory ON public.verification_decisions (organisation_id, factory_id, verified_at DESC);

-- 12. Predictive Intelligence Assessments (model-gated, transparent evidence)
CREATE TABLE public.predictive_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  machine_id uuid,
  process_id uuid,
  model_version_id uuid NOT NULL REFERENCES public.model_versions (id) ON DELETE RESTRICT,
  condition_label text NOT NULL,
  risk_score numeric(5, 4) CHECK (risk_score IS NULL OR (risk_score >= 0 AND risk_score <= 1)),
  confidence numeric(5, 4) CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  estimated_rul_hours numeric(10, 2),
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  limitations text NOT NULL,
  recommended_investigation text NOT NULL,
  is_validated_model boolean NOT NULL DEFAULT false,
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  assessed_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE
);

CREATE INDEX idx_predictive_org_factory ON public.predictive_assessments (organisation_id, factory_id, assessed_at DESC);

-- 13. Alerts & Investigations
CREATE TABLE public.alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  department_id uuid,
  process_id uuid,
  machine_id uuid,
  alert_code text NOT NULL,
  category public.alert_category NOT NULL,
  severity public.alert_severity NOT NULL,
  status public.alert_status NOT NULL DEFAULT 'detected',
  title text NOT NULL,
  description text NOT NULL,
  source_system text NOT NULL,
  source_entity_type text,
  source_entity_id uuid,
  assigned_to uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  resolution_notes text,
  resolved_at timestamptz,
  closed_at timestamptz,
  detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  UNIQUE (factory_id, alert_code),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_alerts_org_factory_status ON public.alerts (organisation_id, factory_id, status, severity);
CREATE INDEX idx_alerts_detected_at ON public.alerts (detected_at DESC);

CREATE TRIGGER trg_alerts_updated_at
  BEFORE UPDATE ON public.alerts
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE TABLE public.alert_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  alert_id uuid NOT NULL,
  author_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE RESTRICT,
  body text NOT NULL CHECK (char_length(trim(body)) > 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, alert_id)
    REFERENCES public.alerts (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE TABLE public.alert_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  alert_id uuid NOT NULL,
  media_asset_id uuid REFERENCES public.media_assets (id) ON DELETE SET NULL,
  label text NOT NULL,
  evidence_ref jsonb NOT NULL DEFAULT '{}'::jsonb,
  attached_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, alert_id)
    REFERENCES public.alerts (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE TABLE public.corrective_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  alert_id uuid NOT NULL,
  title text NOT NULL,
  owner_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  due_date date,
  outcome_summary text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, alert_id)
    REFERENCES public.alerts (organisation_id, factory_id, id) ON DELETE CASCADE
);

CREATE TRIGGER trg_corrective_actions_updated_at
  BEFORE UPDATE ON public.corrective_actions
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 14. Integrations Registry (never marked connected unless verified)
CREATE TABLE public.integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid,
  integration_type public.integration_type NOT NULL,
  provider_name text NOT NULL,
  display_name text NOT NULL,
  status public.integration_status NOT NULL DEFAULT 'not_configured',
  config_redacted jsonb NOT NULL DEFAULT '{}'::jsonb, -- never store raw secrets here
  last_verified_at timestamptz,
  last_sync_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id) REFERENCES public.organisations (id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE
);

CREATE TRIGGER trg_integrations_updated_at
  BEFORE UPDATE ON public.integrations
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 15. User Notifications (Realtime-eligible)
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE CASCADE,
  factory_id uuid REFERENCES public.factories (id) ON DELETE CASCADE,
  recipient_user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  severity public.alert_severity NOT NULL DEFAULT 'info',
  link_path text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_notifications_recipient ON public.notifications (recipient_user_id, read_at, created_at DESC);
