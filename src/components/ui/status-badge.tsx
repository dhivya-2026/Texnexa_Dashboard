import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PauseCircle,
  Wrench,
  WifiOff,
  XCircle,
} from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type {
  AlertSeverity,
  AlertStatus,
  IntegrationStatus,
  JobStatus,
  MachineStatus,
  VerificationStatus,
} from "@/types/domain";

export function MachineStatusBadge({ status }: { status: MachineStatus }) {
  const map: Record<MachineStatus, { label: string; tone: BadgeTone; icon: typeof Activity }> = {
    running: { label: "Running", tone: "success", icon: Activity },
    idle: { label: "Idle", tone: "neutral", icon: PauseCircle },
    setup: { label: "Setup", tone: "indigo", icon: Clock },
    maintenance: { label: "Maintenance", tone: "warning", icon: Wrench },
    fault: { label: "Fault", tone: "critical", icon: AlertCircle },
    offline: { label: "Offline", tone: "critical", icon: WifiOff },
    unknown: { label: "Unknown", tone: "neutral", icon: Clock },
  };
  const { label, tone, icon: Icon } = map[status];
  return (
    <Badge tone={tone}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const map: Record<AlertSeverity, { label: string; tone: BadgeTone }> = {
    critical: { label: "Critical", tone: "critical" },
    high: { label: "High", tone: "critical" },
    medium: { label: "Medium", tone: "warning" },
    low: { label: "Low", tone: "teal" },
    info: { label: "Info", tone: "neutral" },
  };
  const { label, tone } = map[severity];
  return (
    <Badge tone={tone}>
      {(severity === "critical" || severity === "high") ? (
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : severity === "medium" ? (
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{label}</span>
    </Badge>
  );
}

export function DefectSeverityBadge({
  severity,
}: {
  severity: "minor" | "major" | "critical" | "unclassified";
}) {
  const map: Record<
    "minor" | "major" | "critical" | "unclassified",
    { label: string; tone: BadgeTone }
  > = {
    critical: { label: "Critical", tone: "critical" },
    major: { label: "Major", tone: "warning" },
    minor: { label: "Minor", tone: "teal" },
    unclassified: { label: "Unclassified", tone: "neutral" },
  };
  const { label, tone } = map[severity];
  return (
    <Badge tone={tone}>
      {severity === "critical" ? (
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : severity === "major" ? (
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{label}</span>
    </Badge>
  );
}

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const map: Record<AlertStatus, { label: string; tone: BadgeTone }> = {
    detected: { label: "Detected", tone: "critical" },
    reviewed: { label: "Reviewed", tone: "warning" },
    assigned: { label: "Assigned", tone: "indigo" },
    investigating: { label: "Investigating", tone: "teal" },
    resolved: { label: "Resolved", tone: "success" },
    closed: { label: "Closed", tone: "neutral" },
  };
  const { label, tone } = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const map: Record<VerificationStatus, { label: string; tone: BadgeTone; icon: typeof Clock }> = {
    pending: { label: "Pending Review", tone: "warning", icon: Clock },
    confirmed: { label: "Confirmed", tone: "critical", icon: CheckCircle2 },
    rejected: { label: "Rejected (FP)", tone: "neutral", icon: XCircle },
    reclassified: { label: "Reclassified", tone: "indigo", icon: AlertTriangle },
    needs_review: { label: "Needs Review", tone: "warning", icon: AlertTriangle },
  };
  const { label, tone, icon: Icon } = map[status];
  return (
    <Badge tone={tone}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const map: Record<JobStatus, { label: string; tone: BadgeTone }> = {
    queued: { label: "Queued", tone: "neutral" },
    leased: { label: "Leased", tone: "indigo" },
    running: { label: "Processing", tone: "teal" },
    completed: { label: "Completed", tone: "success" },
    retry_scheduled: { label: "Retry Scheduled", tone: "warning" },
    failed: { label: "Failed", tone: "critical" },
    dead_letter: { label: "Dead Letter", tone: "critical" },
    cancelled: { label: "Cancelled", tone: "neutral" },
  };
  const { label, tone } = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function IntegrationStatusBadge({ status }: { status: IntegrationStatus }) {
  const map: Record<IntegrationStatus, { label: string; tone: BadgeTone }> = {
    not_configured: { label: "Not Configured", tone: "neutral" },
    pending_verification: { label: "Pending Verification", tone: "warning" },
    connected: { label: "Connected", tone: "success" },
    degraded: { label: "Degraded", tone: "warning" },
    disconnected: { label: "Disconnected", tone: "critical" },
    error: { label: "Error", tone: "critical" },
  };
  const { label, tone } = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}
