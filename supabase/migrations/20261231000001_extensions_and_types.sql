-- =============================================================================
-- Migration 001: Extensions, Private Schema, Utility Triggers, and Domain Enums
-- TexNexa — Serverless-First Multi-Tenant Manufacturing Intelligence Platform
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Dedicated schema for SECURITY DEFINER helpers and internal triggers.
-- NOT exposed through PostgREST (`schemas = ["public"]`).
CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- Reusable updated_at trigger function
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

-- Canonical application roles (7 industrial roles)
CREATE TYPE public.app_role AS ENUM (
  'factory_owner',
  'plant_head',
  'quality_manager',
  'production_manager',
  'maintenance_engineer',
  'ai_system_admin',
  'operator_inspector'
);

-- Canonical data trust / provenance states
CREATE TYPE public.data_status AS ENUM (
  'live',
  'delayed',
  'offline',
  'demo',
  'estimated',
  'unavailable'
);

CREATE TYPE public.membership_status AS ENUM (
  'invited',
  'active',
  'suspended',
  'revoked'
);

CREATE TYPE public.machine_status AS ENUM (
  'running',
  'idle',
  'setup',
  'maintenance',
  'fault',
  'offline',
  'unknown'
);

CREATE TYPE public.shift_code AS ENUM (
  'shift_a',
  'shift_b',
  'shift_c',
  'general',
  'custom'
);

CREATE TYPE public.media_kind AS ENUM (
  'video',
  'image',
  'frame',
  'evidence_crop',
  'report'
);

CREATE TYPE public.media_status AS ENUM (
  'pending_upload',
  'uploaded',
  'validating',
  'ready',
  'failed',
  'archived'
);

CREATE TYPE public.job_type AS ENUM (
  'video_probe_and_extract',
  'frame_cv_inference',
  'image_cv_inference',
  'report_export',
  'sensor_anomaly_batch'
);

CREATE TYPE public.job_status AS ENUM (
  'queued',
  'leased',
  'running',
  'completed',
  'retry_scheduled',
  'failed',
  'dead_letter',
  'cancelled'
);

CREATE TYPE public.verification_status AS ENUM (
  'pending',
  'confirmed',
  'rejected',
  'reclassified',
  'needs_review'
);

CREATE TYPE public.defect_severity AS ENUM (
  'minor',
  'major',
  'critical',
  'unclassified'
);

CREATE TYPE public.alert_severity AS ENUM (
  'info',
  'low',
  'medium',
  'high',
  'critical'
);

-- Lifecycle: Detected -> Reviewed -> Assigned -> Investigating -> Resolved -> Closed
CREATE TYPE public.alert_status AS ENUM (
  'detected',
  'reviewed',
  'assigned',
  'investigating',
  'resolved',
  'closed'
);

CREATE TYPE public.alert_category AS ENUM (
  'quality',
  'production',
  'machine',
  'sensor',
  'ai_observation',
  'maintenance',
  'system'
);

CREATE TYPE public.model_status AS ENUM (
  'draft',
  'evaluating',
  'validated_shadow',
  'validated_production',
  'deprecated',
  'retired'
);

CREATE TYPE public.integration_type AS ENUM (
  'erp',
  'mes',
  'iiot',
  'sensor_gateway',
  'camera',
  'cctv',
  'plc_controller',
  'external_api'
);

CREATE TYPE public.integration_status AS ENUM (
  'not_configured',
  'pending_verification',
  'connected',
  'degraded',
  'disconnected',
  'error'
);
