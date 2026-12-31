import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FlaskConical,
  HelpCircle,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DataStatus } from "@/types/domain";

const STATUS_META: Record<
  DataStatus,
  { label: string; classes: string; dotClass: string; description: string }
> = {
  live: {
    label: "Live",
    classes: "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]",
    dotClass: "bg-[#16A34A]",
    description: "Verified recent data within configured freshness SLA.",
  },
  delayed: {
    label: "Delayed",
    classes: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
    dotClass: "bg-[#D97706]",
    description: "Connected source whose latest update exceeds freshness SLA.",
  },
  offline: {
    label: "Offline",
    classes: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
    dotClass: "bg-[#DC2626]",
    description: "Configured source is currently unreachable.",
  },
  demo: {
    label: "Demo",
    classes: "bg-[#EEF2FF] text-[#1E2A5A] border-[#C7D2FE]",
    dotClass: "bg-[#1E2A5A]",
    description: "Clearly labelled demonstration data — not live factory telemetry.",
  },
  estimated: {
    label: "Estimated",
    classes: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
    dotClass: "bg-[#0F766E]",
    description: "Derived or interpolated figure with documented calculation.",
  },
  unavailable: {
    label: "Unavailable",
    classes: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
    dotClass: "bg-[#94A3B8]",
    description: "Backend source or validated model not connected yet.",
  },
};

function renderStatusIcon(status: DataStatus) {
  switch (status) {
    case "live":
      return <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "delayed":
      return <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "offline":
      return <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "demo":
      return <FlaskConical className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "estimated":
      return <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "unavailable":
      return <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
}

export interface DataStatusPillProps {
  status: DataStatus;
  labelOverride?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Mandatory provenance pill enforcing Master Prompt Section 9 (Data Trust).
 * Always pairs status color with an icon and readable text label.
 */
export function DataStatusPill({
  status,
  labelOverride,
  compact = false,
  className,
}: DataStatusPillProps) {
  const meta = STATUS_META[status];
  return (
    <span
      title={meta.description}
      className={cn(
        "inline-flex items-center gap-1 rounded border font-medium whitespace-nowrap",
        compact ? "px-1.5 py-0.5 text-[10px] leading-3.5" : "px-2 py-0.5 text-[11px] leading-4",
        meta.classes,
        className,
      )}
    >
      {renderStatusIcon(status)}
      <span>{labelOverride ?? meta.label}</span>
    </span>
  );
}

export const ALL_DATA_STATUSES: readonly {
  status: DataStatus;
  label: string;
  description: string;
}[] = [
  { status: "live", label: STATUS_META.live.label, description: STATUS_META.live.description },
  { status: "delayed", label: STATUS_META.delayed.label, description: STATUS_META.delayed.description },
  { status: "offline", label: STATUS_META.offline.label, description: STATUS_META.offline.description },
  { status: "demo", label: STATUS_META.demo.label, description: STATUS_META.demo.description },
  { status: "estimated", label: STATUS_META.estimated.label, description: STATUS_META.estimated.description },
  { status: "unavailable", label: STATUS_META.unavailable.label, description: STATUS_META.unavailable.description },
];
