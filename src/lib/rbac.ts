import type { AppRole } from "@/types/domain";

export type Permission =
  | "overview:read"
  | "manufacturing:read"
  | "quality:read"
  | "quality:inspect"
  | "quality:verify"
  | "video:read"
  | "video:upload"
  | "production:read"
  | "machines:read"
  | "machines:maintain"
  | "predictive:read"
  | "alerts:read"
  | "alerts:manage"
  | "alerts:comment"
  | "analytics:read"
  | "data_ai:manage"
  | "integrations:read"
  | "integrations:manage"
  | "admin:manage";

export interface RoleMetadata {
  id: AppRole;
  label: string;
  shortLabel: string;
  scope: "organisation" | "factory";
  description: string;
  permissions: readonly Permission[];
}

export const ROLE_DEFINITIONS: Record<AppRole, RoleMetadata> = {
  factory_owner: {
    id: "factory_owner",
    label: "Factory Owner / Managing Director",
    shortLabel: "Factory Owner",
    scope: "organisation",
    description: "Multi-factory visibility, business-level performance, operational risks, and executive reporting.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "quality:read",
      "video:read",
      "production:read",
      "machines:read",
      "predictive:read",
      "alerts:read",
      "alerts:manage",
      "alerts:comment",
      "analytics:read",
      "integrations:read",
      "admin:manage",
    ],
  },
  plant_head: {
    id: "plant_head",
    label: "Plant Head / Factory Manager",
    shortLabel: "Plant Head",
    scope: "factory",
    description: "Manufacturing control tower, department monitoring, operational alerts, and investigations.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "quality:read",
      "quality:inspect",
      "quality:verify",
      "video:read",
      "video:upload",
      "production:read",
      "machines:read",
      "machines:maintain",
      "predictive:read",
      "alerts:read",
      "alerts:manage",
      "alerts:comment",
      "analytics:read",
      "integrations:read",
    ],
  },
  quality_manager: {
    id: "quality_manager",
    label: "Quality Manager",
    shortLabel: "Quality Manager",
    scope: "factory",
    description: "Inspection workflows, video intelligence, defect analysis, human verification, and quality reports.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "quality:read",
      "quality:inspect",
      "quality:verify",
      "video:read",
      "video:upload",
      "production:read",
      "alerts:read",
      "alerts:manage",
      "alerts:comment",
      "analytics:read",
    ],
  },
  production_manager: {
    id: "production_manager",
    label: "Production Manager",
    shortLabel: "Production Mgr",
    scope: "factory",
    description: "Output, efficiency, process comparisons, shifts, rework, waste, and production deviations.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "quality:read",
      "production:read",
      "machines:read",
      "alerts:read",
      "alerts:manage",
      "alerts:comment",
      "analytics:read",
    ],
  },
  maintenance_engineer: {
    id: "maintenance_engineer",
    label: "Maintenance Engineer",
    shortLabel: "Maintenance Eng",
    scope: "factory",
    description: "Machine health, downtime, sensors, abnormal patterns, maintenance logs, and predictive alerts.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "machines:read",
      "machines:maintain",
      "predictive:read",
      "alerts:read",
      "alerts:manage",
      "alerts:comment",
      "analytics:read",
    ],
  },
  ai_system_admin: {
    id: "ai_system_admin",
    label: "AI / System Administrator",
    shortLabel: "AI / Sys Admin",
    scope: "organisation",
    description: "Data ingestion, model registry, processing queues, datasets, integrations, and RBAC config.",
    permissions: [
      "overview:read",
      "manufacturing:read",
      "quality:read",
      "video:read",
      "video:upload",
      "production:read",
      "machines:read",
      "predictive:read",
      "alerts:read",
      "alerts:comment",
      "analytics:read",
      "data_ai:manage",
      "integrations:read",
      "integrations:manage",
      "admin:manage",
    ],
  },
  operator_inspector: {
    id: "operator_inspector",
    label: "Operator / Inspector",
    shortLabel: "Operator",
    scope: "factory",
    description: "Assigned inspection tasks, image/video submissions, defect verification, and alert comments.",
    permissions: [
      "overview:read",
      "quality:read",
      "quality:inspect",
      "quality:verify",
      "video:read",
      "video:upload",
      "alerts:read",
      "alerts:comment",
    ],
  },
};

export const ALL_ROLES: readonly AppRole[] = [
  "factory_owner",
  "plant_head",
  "quality_manager",
  "production_manager",
  "maintenance_engineer",
  "ai_system_admin",
  "operator_inspector",
];

/** UI-only helper. Authoritative authorization ALWAYS executes via PostgreSQL RLS. */
export function hasPermission(role: AppRole, permission: Permission): boolean {
  return ROLE_DEFINITIONS[role].permissions.includes(permission);
}
