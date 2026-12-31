-- =============================================================================
-- Migration 004: Row Level Security (RLS) Helpers & Tenant-Isolated Policies
-- Enforces Organisation + Factory + Role boundaries strictly inside PostgreSQL.
-- No USING (true) policies on any tenant table.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Non-recursive SECURITY DEFINER helper functions (private schema)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION private.is_org_admin(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organisation_memberships m
    WHERE m.organisation_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
      AND m.role IN ('factory_owner', 'ai_system_admin')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_member(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organisation_memberships m
    WHERE m.organisation_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
  ) OR EXISTS (
    SELECT 1
    FROM public.factory_memberships fm
    WHERE fm.organisation_id = p_org_id
      AND fm.user_id = (SELECT auth.uid())
      AND fm.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.has_org_role(p_org_id uuid, p_roles public.app_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organisation_memberships m
    WHERE m.organisation_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
      AND m.role = ANY (p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION private.has_factory_access(p_org_id uuid, p_factory_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.is_org_admin(p_org_id)
    OR EXISTS (
      SELECT 1
      FROM public.factory_memberships fm
      WHERE fm.organisation_id = p_org_id
        AND fm.factory_id = p_factory_id
        AND fm.user_id = (SELECT auth.uid())
        AND fm.status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION private.has_factory_role(
  p_org_id uuid,
  p_factory_id uuid,
  p_roles public.app_role[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.has_org_role(p_org_id, ARRAY['factory_owner', 'ai_system_admin']::public.app_role[])
    OR EXISTS (
      SELECT 1
      FROM public.factory_memberships fm
      WHERE fm.organisation_id = p_org_id
        AND fm.factory_id = p_factory_id
        AND fm.user_id = (SELECT auth.uid())
        AND fm.status = 'active'
        AND fm.role = ANY (p_roles)
    );
$$;

-- Validates storage object key shape: {org_uuid}/{factory_uuid}/...
CREATE OR REPLACE FUNCTION private.can_access_storage_path(p_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_parts text[];
  v_org_id uuid;
  v_factory_id uuid;
BEGIN
  v_parts := string_to_array(p_name, '/');
  IF array_length(v_parts, 1) < 3 THEN
    RETURN false;
  END IF;
  -- Reject path traversal segments
  IF p_name LIKE '%..%' THEN
    RETURN false;
  END IF;
  BEGIN
    v_org_id := v_parts[1]::uuid;
    v_factory_id := v_parts[2]::uuid;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN false;
  END;
  RETURN private.has_factory_access(v_org_id, v_factory_id);
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Enable RLS on ALL application tables
-- -----------------------------------------------------------------------------

ALTER TABLE public.organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.factories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manufacturing_processes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organisation_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.factory_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machine_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.defect_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_frames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_detections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictive_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corrective_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Reference catalogues (read-only for authenticated users)
-- -----------------------------------------------------------------------------

CREATE POLICY process_catalog_select ON public.process_catalog
  FOR SELECT TO authenticated USING (true);

CREATE POLICY role_permissions_select ON public.role_permissions
  FOR SELECT TO authenticated USING (true);

-- -----------------------------------------------------------------------------
-- 4. Tenancy & Hierarchy policies
-- -----------------------------------------------------------------------------

CREATE POLICY organisations_select ON public.organisations
  FOR SELECT TO authenticated USING (private.is_org_member(id));

CREATE POLICY organisations_update ON public.organisations
  FOR UPDATE TO authenticated
  USING (private.is_org_admin(id))
  WITH CHECK (private.is_org_admin(id));

CREATE POLICY factories_select ON public.factories
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, id));

CREATE POLICY factories_manage ON public.factories
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id))
  WITH CHECK (private.is_org_admin(organisation_id));

CREATE POLICY departments_select ON public.departments
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY departments_manage ON public.departments
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id))
  WITH CHECK (private.is_org_admin(organisation_id));

CREATE POLICY mfg_processes_select ON public.manufacturing_processes
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY mfg_processes_manage ON public.manufacturing_processes
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id))
  WITH CHECK (private.is_org_admin(organisation_id));

CREATE POLICY production_lines_select ON public.production_lines
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY production_lines_manage ON public.production_lines
  FOR ALL TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id, ARRAY['plant_head']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id, ARRAY['plant_head']::public.app_role[]));

CREATE POLICY machines_select ON public.machines
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY machines_manage ON public.machines
  FOR ALL TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id, ARRAY['plant_head', 'maintenance_engineer']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id, ARRAY['plant_head', 'maintenance_engineer']::public.app_role[]));

-- User profiles: self-access + org admins within shared org
CREATE POLICY user_profiles_select_self ON public.user_profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));

CREATE POLICY user_profiles_update_self ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY org_memberships_select ON public.organisation_memberships
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR private.is_org_admin(organisation_id));

CREATE POLICY org_memberships_manage ON public.organisation_memberships
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id))
  WITH CHECK (private.is_org_admin(organisation_id));

CREATE POLICY factory_memberships_select ON public.factory_memberships
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR private.is_org_admin(organisation_id));

CREATE POLICY factory_memberships_manage ON public.factory_memberships
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id))
  WITH CHECK (private.is_org_admin(organisation_id));

-- Audit logs: append-only via server/service_role or explicit org actor inserts; NO update/delete
CREATE POLICY audit_logs_select ON public.audit_logs
  FOR SELECT TO authenticated
  USING (private.is_org_admin(organisation_id));

-- -----------------------------------------------------------------------------
-- 5. Production, Machine, Sensor & Maintenance policies
-- -----------------------------------------------------------------------------

CREATE POLICY production_records_select ON public.production_records
  FOR SELECT TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY production_records_write ON public.production_records
  FOR INSERT TO authenticated
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'production_manager']::public.app_role[]));

CREATE POLICY sensor_observations_select ON public.sensor_observations
  FOR SELECT TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY machine_events_select ON public.machine_events
  FOR SELECT TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY maintenance_records_select ON public.maintenance_records
  FOR SELECT TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY maintenance_records_write ON public.maintenance_records
  FOR ALL TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'maintenance_engineer']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'maintenance_engineer']::public.app_role[]));

-- -----------------------------------------------------------------------------
-- 6. Quality, Video Intelligence & AI Separation policies
-- -----------------------------------------------------------------------------

CREATE POLICY defect_catalog_select ON public.defect_catalog
  FOR SELECT TO authenticated USING (private.is_org_member(organisation_id));

CREATE POLICY defect_catalog_manage ON public.defect_catalog
  FOR ALL TO authenticated
  USING (private.is_org_admin(organisation_id) OR private.has_org_role(organisation_id, ARRAY['quality_manager']::public.app_role[]))
  WITH CHECK (private.is_org_admin(organisation_id) OR private.has_org_role(organisation_id, ARRAY['quality_manager']::public.app_role[]));

CREATE POLICY model_registry_select ON public.model_registry
  FOR SELECT TO authenticated
  USING (organisation_id IS NULL OR private.is_org_admin(organisation_id) OR private.has_org_role(organisation_id, ARRAY['quality_manager']::public.app_role[]));

CREATE POLICY model_registry_manage ON public.model_registry
  FOR ALL TO authenticated
  USING (organisation_id IS NOT NULL AND private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]))
  WITH CHECK (organisation_id IS NOT NULL AND private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]));

CREATE POLICY model_versions_select ON public.model_versions
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.model_registry mr
    WHERE mr.id = model_versions.model_id
      AND (mr.organisation_id IS NULL OR private.is_org_admin(mr.organisation_id) OR private.has_org_role(mr.organisation_id, ARRAY['quality_manager']::public.app_role[]))
  ));

CREATE POLICY datasets_select ON public.datasets
  FOR SELECT TO authenticated
  USING (private.has_org_role(organisation_id, ARRAY['ai_system_admin', 'factory_owner', 'quality_manager']::public.app_role[]));

CREATE POLICY datasets_manage ON public.datasets
  FOR ALL TO authenticated
  USING (private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]))
  WITH CHECK (private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]));

CREATE POLICY inspection_sessions_select ON public.inspection_sessions
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY inspection_sessions_insert ON public.inspection_sessions
  FOR INSERT TO authenticated
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'operator_inspector']::public.app_role[]));

CREATE POLICY inspection_sessions_update ON public.inspection_sessions
  FOR UPDATE TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager']::public.app_role[]));

CREATE POLICY media_assets_select ON public.media_assets
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY media_assets_insert ON public.media_assets
  FOR INSERT TO authenticated
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'operator_inspector']::public.app_role[]));

-- Processing jobs, extracted frames, AI detections, predictive assessments:
-- READ-ONLY for authorized users; WRITE exclusively via service_role Edge Functions / workers.
CREATE POLICY processing_jobs_select ON public.processing_jobs
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY extracted_frames_select ON public.extracted_frames
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY ai_detections_select ON public.ai_detections
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY predictive_assessments_select ON public.predictive_assessments
  FOR SELECT TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

-- Verification decisions: strictly separate human write path
CREATE POLICY verification_decisions_select ON public.verification_decisions
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY verification_decisions_insert ON public.verification_decisions
  FOR INSERT TO authenticated
  WITH CHECK (
    verified_by = (SELECT auth.uid())
    AND private.has_factory_role(organisation_id, factory_id,
      ARRAY['plant_head', 'quality_manager', 'operator_inspector']::public.app_role[])
  );

-- -----------------------------------------------------------------------------
-- 7. Alerts, Investigations, Integrations & Notifications
-- -----------------------------------------------------------------------------

CREATE POLICY alerts_select ON public.alerts
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY alerts_manage ON public.alerts
  FOR ALL TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY alert_comments_select ON public.alert_comments
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY alert_comments_insert ON public.alert_comments
  FOR INSERT TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()) AND private.has_factory_access(organisation_id, factory_id));

CREATE POLICY alert_evidence_select ON public.alert_evidence
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY alert_evidence_insert ON public.alert_evidence
  FOR INSERT TO authenticated
  WITH CHECK (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY corrective_actions_select ON public.corrective_actions
  FOR SELECT TO authenticated USING (private.has_factory_access(organisation_id, factory_id));

CREATE POLICY corrective_actions_manage ON public.corrective_actions
  FOR ALL TO authenticated
  USING (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]))
  WITH CHECK (private.has_factory_role(organisation_id, factory_id,
    ARRAY['plant_head', 'quality_manager', 'production_manager', 'maintenance_engineer']::public.app_role[]));

CREATE POLICY integrations_select ON public.integrations
  FOR SELECT TO authenticated
  USING (
    private.is_org_admin(organisation_id)
    OR (factory_id IS NOT NULL AND private.has_factory_role(organisation_id, factory_id, ARRAY['plant_head']::public.app_role[]))
  );

CREATE POLICY integrations_manage ON public.integrations
  FOR ALL TO authenticated
  USING (private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]))
  WITH CHECK (private.has_org_role(organisation_id, ARRAY['ai_system_admin']::public.app_role[]));

CREATE POLICY notifications_select_self ON public.notifications
  FOR SELECT TO authenticated
  USING (recipient_user_id = (SELECT auth.uid()) AND private.is_org_member(organisation_id));

CREATE POLICY notifications_update_self ON public.notifications
  FOR UPDATE TO authenticated
  USING (recipient_user_id = (SELECT auth.uid()))
  WITH CHECK (recipient_user_id = (SELECT auth.uid()));
