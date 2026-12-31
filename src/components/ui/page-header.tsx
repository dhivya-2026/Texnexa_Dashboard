import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import type { DataStatus } from "@/types/domain";

export interface PageHeaderProps {
  title: string;
  description: string;
  dataStatus?: DataStatus;
  stageTag?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  dataStatus,
  stageTag,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">{title}</h1>
          {dataStatus ? <DataStatusPill status={dataStatus} /> : null}
          {stageTag ? (
            <span className="rounded border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#475569]">
              {stageTag}
            </span>
          ) : null}
        </div>
        <p className="mt-1 max-w-3xl text-xs leading-5 text-[#64748B]">{description}</p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
