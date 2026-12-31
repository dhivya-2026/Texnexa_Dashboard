-- =============================================================================
-- Migration 002: Multi-Tenant Hierarchy, RBAC Memberships, and Audit Trail
-- Hierarchy: Organisation -> Factory -> Department -> Process -> Machine / Line
-- =============================================================================

-- 1. Organisations (Top-level tenant boundary)
CREATE TABLE public.organisations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
  default_timezone text NOT NULL DEFAULT 'UTC',
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_organisations_updated_at
  BEFORE UPDATE ON public.organisations
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 2. Factories
CREATE TABLE public.factories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  code text NOT NULL,
  country_code char(2),
  city text,
  timezone text NOT NULL DEFAULT 'UTC',
  shift_schedule jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'commissioning', 'inactive', 'archived')),
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  last_ingested_at timestamptz,
  created_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organisation_id, code),
  UNIQUE (organisation_id, id)
);

CREATE INDEX idx_factories_org ON public.factories (organisation_id);

CREATE TRIGGER trg_factories_updated_at
  BEFORE UPDATE ON public.factories
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 3. Departments
CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  name text NOT NULL,
  code text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  UNIQUE (factory_id, code),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_departments_org_factory ON public.departments (organisation_id, factory_id);

CREATE TRIGGER trg_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 4. Configurable Textile Process Catalogue (18 extensible domains)
CREATE TABLE public.process_catalog (
  code text PRIMARY KEY CHECK (code ~ '^[a-z0-9_]+$'),
  name text NOT NULL,
  stage_group text NOT NULL,
  display_order integer NOT NULL,
  description text,
  default_metric_schema jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_system_default boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 5. Factory-Configured Manufacturing Processes
CREATE TABLE public.manufacturing_processes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  department_id uuid NOT NULL,
  process_catalog_code text REFERENCES public.process_catalog (code) ON DELETE RESTRICT,
  custom_name text NOT NULL,
  metric_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  target_unit text,
  is_enabled boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, department_id)
    REFERENCES public.departments (organisation_id, factory_id, id) ON DELETE CASCADE,
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_mfg_processes_org_factory ON public.manufacturing_processes (organisation_id, factory_id);
CREATE INDEX idx_mfg_processes_dept ON public.manufacturing_processes (department_id);

CREATE TRIGGER trg_mfg_processes_updated_at
  BEFORE UPDATE ON public.manufacturing_processes
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 6. Production Lines
CREATE TABLE public.production_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  process_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, process_id)
    REFERENCES public.manufacturing_processes (organisation_id, factory_id, id) ON DELETE CASCADE,
  UNIQUE (factory_id, code),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_production_lines_org_factory ON public.production_lines (organisation_id, factory_id);

CREATE TRIGGER trg_production_lines_updated_at
  BEFORE UPDATE ON public.production_lines
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 7. Machines
CREATE TABLE public.machines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  process_id uuid NOT NULL,
  production_line_id uuid,
  asset_code text NOT NULL,
  name text NOT NULL,
  manufacturer text,
  model_name text,
  serial_number text,
  operating_status public.machine_status NOT NULL DEFAULT 'unknown',
  data_status public.data_status NOT NULL DEFAULT 'unavailable',
  last_heartbeat_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  installed_at date,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id, process_id)
    REFERENCES public.manufacturing_processes (organisation_id, factory_id, id) ON DELETE CASCADE,
  FOREIGN KEY (organisation_id, factory_id, production_line_id)
    REFERENCES public.production_lines (organisation_id, factory_id, id) ON DELETE SET NULL,
  UNIQUE (factory_id, asset_code),
  UNIQUE (organisation_id, factory_id, id)
);

CREATE INDEX idx_machines_org_factory ON public.machines (organisation_id, factory_id);
CREATE INDEX idx_machines_process ON public.machines (process_id);
CREATE INDEX idx_machines_status ON public.machines (factory_id, operating_status);

CREATE TRIGGER trg_machines_updated_at
  BEFORE UPDATE ON public.machines
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 8. User Profiles (1:1 with auth.users)
CREATE TABLE public.user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL,
  job_title text,
  default_organisation_id uuid REFERENCES public.organisations (id) ON DELETE SET NULL,
  default_factory_id uuid REFERENCES public.factories (id) ON DELETE SET NULL,
  avatar_path text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 9. Organisation-Level Memberships
CREATE TABLE public.organisation_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  status public.membership_status NOT NULL DEFAULT 'active',
  invited_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organisation_id, user_id, role)
);

CREATE INDEX idx_org_memberships_user ON public.organisation_memberships (user_id, status);
CREATE INDEX idx_org_memberships_org ON public.organisation_memberships (organisation_id, status);

CREATE TRIGGER trg_org_memberships_updated_at
  BEFORE UPDATE ON public.organisation_memberships
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 10. Factory-Level Memberships
CREATE TABLE public.factory_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL,
  factory_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  status public.membership_status NOT NULL DEFAULT 'active',
  invited_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  FOREIGN KEY (organisation_id, factory_id) REFERENCES public.factories (organisation_id, id) ON DELETE CASCADE,
  UNIQUE (factory_id, user_id, role)
);

CREATE INDEX idx_factory_memberships_user ON public.factory_memberships (user_id, status);
CREATE INDEX idx_factory_memberships_scope ON public.factory_memberships (organisation_id, factory_id, status);

CREATE TRIGGER trg_factory_memberships_updated_at
  BEFORE UPDATE ON public.factory_memberships
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 11. Role Permission Reference Table (DB mirror of src/lib/rbac.ts)
CREATE TABLE public.role_permissions (
  role public.app_role NOT NULL,
  permission text NOT NULL,
  PRIMARY KEY (role, permission)
);

-- 12. Append-Only Audit Log
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.organisations (id) ON DELETE RESTRICT,
  factory_id uuid REFERENCES public.factories (id) ON DELETE SET NULL,
  actor_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  actor_role public.app_role,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  summary text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_id text,
  occurred_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_audit_logs_org_time ON public.audit_logs (organisation_id, occurred_at DESC);
CREATE INDEX idx_audit_logs_factory_time ON public.audit_logs (factory_id, occurred_at DESC);
