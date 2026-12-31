import type {
  AlertSeverity,
  AlertStatus,
  AppRole,
  DataStatus,
  IntegrationStatus,
  JobStatus,
  MachineStatus,
  ShiftCode,
  VerificationStatus,
} from "@/types/domain";

export interface DemoOrganisation {
  id: string;
  name: string;
  slug: string;
  dataStatus: "demo";
}

export interface DemoFactory {
  id: string;
  organisationId: string;
  name: string;
  code: string;
  city: string;
  timezone: string;
  dataStatus: "demo";
}

export interface DemoDepartment {
  id: string;
  organisationId: string;
  factoryId: string;
  name: string;
  code: string;
}

export interface DemoProcessInstance {
  id: string;
  organisationId: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  name: string;
  unit: string;
  targetEfficiencyPct: number;
  actualEfficiencyPct: number;
  plannedOutput: number;
  actualOutput: number;
  defectRatePct: number;
  reworkPct: number;
  wastePct: number;
  downtimeMinutes: number;
  dataStatus: "demo";
}

export interface DemoMachine {
  id: string;
  organisationId: string;
  factoryId: string;
  departmentId: string;
  processId: string;
  processCode: string;
  assetCode: string;
  name: string;
  manufacturer: string;
  model: string;
  status: MachineStatus;
  availabilityPct: number;
  downtimeMinutes7d: number;
  temperatureC: number;
  vibrationMmS: number;
  speedValue: number;
  speedUnit: string;
  lastHeartbeatAt: string;
  sensorTrend: readonly {
    label: string;
    temperatureC: number;
    vibrationMmS: number;
    speedValue: number;
  }[];
  maintenanceLogs: readonly {
    id: string;
    date: string;
    type: "preventive" | "corrective" | "inspection";
    summary: string;
    technician: string;
    downtimeMinutes: number;
  }[];
  dataStatus: "demo";
}

export interface DemoProductionPoint {
  date: string; // YYYY-MM-DD or HH:00
  label: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  shift: ShiftCode;
  plannedUnits: number;
  actualUnits: number;
  efficiencyPct: number;
  defectRatePct: number;
  defectsCount: number;
  inspectedCount: number;
  downtimeMinutes: number;
  eventNote?: string;
}

export interface DemoDefectCatalogItem {
  id: string;
  code: string;
  name: string;
  processCode: string;
  defaultSeverity: "minor" | "major" | "critical";
  count7d: number;
  description: string;
}

export interface DemoAiDetection {
  id: string;
  organisationId: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  machineId: string;
  machineCode: string;
  videoJobId: string | null;
  videoTimestampSec: number | null;
  frameRef: string;
  predictedLabel: string;
  confidence: number;
  predictedSeverity: "minor" | "major" | "critical";
  modelVersion: string;
  bbox: { x: number; y: number; w: number; h: number };
  detectedAt: string;
  initialVerificationStatus: VerificationStatus;
  initialVerifiedBy: string | null;
  initialVerifiedLabel: string | null;
  initialNotes: string | null;
  dataStatus: "demo";
}

export interface DemoVideoJob {
  id: string;
  fileName: string;
  factoryId: string;
  factoryName: string;
  departmentId: string;
  processCode: string;
  processName: string;
  machineId: string;
  machineCode: string;
  batchRef: string;
  shift: ShiftCode;
  durationSec: number;
  fps: number;
  resolution: string;
  sizeMb: number;
  status: JobStatus;
  progressPct: number;
  framesExtracted: number;
  totalFramesTarget: number;
  detectionsCount: number;
  uploadedAt: string;
  recordedAt: string;
  dataStatus: "demo";
}

export interface DemoAlert {
  id: string;
  alertCode: string;
  organisationId: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  machineId: string | null;
  machineCode: string | null;
  category: "quality" | "production" | "machine" | "sensor" | "ai_observation" | "maintenance";
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  sourceSystem: string;
  evidenceRef: string;
  owner: string | null;
  detectedAt: string;
  comments: readonly {
    id: string;
    author: string;
    body: string;
    at: string;
  }[];
  correctiveAction: string;
  dataStatus: "demo";
}

export interface DemoPredictiveAssessment {
  id: string;
  machineId: string;
  machineCode: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  condition: string;
  riskScore: number;
  confidence: number;
  estimatedRulHours: number | null;
  modelVersion: string;
  evidence: string;
  limitations: string;
  recommendedInvestigation: string;
  assessedAt: string;
  dataStatus: "demo";
}

export interface DemoActivityItem {
  id: string;
  factoryId: string;
  departmentId: string;
  processCode: string;
  kind: "production" | "quality" | "machine" | "alert" | "video";
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
  dataStatus: DataStatus;
}

export interface DemoModelItem {
  id: string;
  name: string;
  taskType: string;
  processCode: string;
  version: string;
  provider: string;
  deploymentStatus: "draft" | "evaluating" | "validated_shadow" | "deprecated";
  precision: number | null;
  recall: number | null;
  limitations: string;
  updatedAt: string;
}

export interface DemoDatasetItem {
  id: string;
  name: string;
  version: string;
  processCode: string;
  itemCount: number;
  annotationStatus: "draft" | "in_progress" | "reviewed";
  verificationStatus: "unverified" | "partial" | "verified";
  updatedAt: string;
}

export interface DemoIntegrationItem {
  id: string;
  name: string;
  type: "ERP" | "MES" | "IIoT" | "Sensor Gateway" | "Camera" | "CCTV" | "PLC Controller" | "External API";
  provider: string;
  status: IntegrationStatus;
  scope: string;
  lastVerifiedAt: string | null;
  lastSyncAt: string | null;
  note: string;
}

export interface DemoUserItem {
  id: string;
  fullName: string;
  email: string;
  role: AppRole;
  scope: string;
  status: "active" | "invited";
  lastActiveAt: string;
}

export interface DemoAuditLogItem {
  id: string;
  occurredAt: string;
  actor: string;
  role: AppRole;
  action: string;
  entity: string;
  summary: string;
}
