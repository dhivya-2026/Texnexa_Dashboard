/**
 * Core shared TypeScript domain types for TexNexa.
 * Mirrors supabase/migrations/20261231000001..003.
 */

export type AppRole =
  | "factory_owner"
  | "plant_head"
  | "quality_manager"
  | "production_manager"
  | "maintenance_engineer"
  | "ai_system_admin"
  | "operator_inspector";

export type DataStatus =
  | "live"
  | "delayed"
  | "offline"
  | "demo"
  | "estimated"
  | "unavailable";

export type ShiftCode = "shift_a" | "shift_b" | "shift_c" | "general" | "custom";

export type MachineStatus =
  | "running"
  | "idle"
  | "setup"
  | "maintenance"
  | "fault"
  | "offline"
  | "unknown";

export type AlertSeverity = "info" | "low" | "medium" | "high" | "critical";

export type AlertStatus =
  | "detected"
  | "reviewed"
  | "assigned"
  | "investigating"
  | "resolved"
  | "closed";

export type VerificationStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "reclassified"
  | "needs_review";

export type JobStatus =
  | "queued"
  | "leased"
  | "running"
  | "completed"
  | "retry_scheduled"
  | "failed"
  | "dead_letter"
  | "cancelled";

export type MediaKind = "video" | "image" | "frame" | "evidence_crop" | "report";

export type IntegrationStatus =
  | "not_configured"
  | "pending_verification"
  | "connected"
  | "degraded"
  | "disconnected"
  | "error";

export interface GlobalFilterState {
  organisationId: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  machineOrLineId: string;
  dateRange: "24h" | "7d" | "30d" | "90d" | "custom";
  shift: "all" | ShiftCode;
}

export interface StorageBucketsConfig {
  rawVideos: string;
  images: string;
  frames: string;
  evidence: string;
  reports: string;
}

export interface AuthSessionSummary {
  configured: boolean;
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  fullName: string | null;
  activeRole: AppRole;
}
