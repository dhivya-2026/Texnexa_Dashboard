import { cn } from "@/lib/utils";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import type { DataStatus } from "@/types/domain";

export interface KpiCardProps {
  title: string;
  value: string | null;
  unit?: string;
  subtitle: string;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  dataStatus: DataStatus;
  lastUpdated?: string | null;
  className?: string;
}

/**
 * Industrial KPI tile with strict tabular numerals and mandatory provenance badge.
 * Never invents numbers when `value` is null.
 */
export function KpiCard({
  title,
  value,
  unit,
  subtitle,
  delta,
  deltaTone = "neutral",
  dataStatus,
  lastUpdated,
  className,
}: KpiCardProps) {
  const deltaClass =
    deltaTone === "positive"
      ? "text-[#166534] bg-[#F0FDF4] border-[#BBF7D0]"
      : deltaTone === "negative"
        ? "text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]"
        : "text-[#475569] bg-[#F1F5F9] border-[#E2E8F0]";

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-md border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">{title}</span>
        <DataStatusPill status={dataStatus} compact />
      </div>

      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              "text-2xl font-bold tracking-tight tabular-nums",
              value !== null ? "text-[#0F172A]" : "text-[#94A3B8]",
            )}
          >
            {value ?? "—"}
          </span>
          {unit && value !== null ? (
            <span className="text-xs font-medium text-[#64748B]">{unit}</span>
          ) : null}
        </div>
        {delta ? (
          <span
            className={cn(
              "rounded border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
              deltaClass,
            )}
          >
            {delta}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
        <span className="truncate">{subtitle}</span>
        {lastUpdated ? <span className="shrink-0 tabular-nums">{lastUpdated}</span> : null}
      </div>
    </div>
  );
}
