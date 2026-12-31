"use client";

import type { ReactNode } from "react";
import { Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import type { DataStatus } from "@/types/domain";

export interface ChartCardProps {
  title: string;
  subtitle: string;
  dataStatus: DataStatus;
  onExportCsv?: () => void;
  actions?: ReactNode;
  footerNote?: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  dataStatus,
  onExportCsv,
  actions,
  footerNote,
  children,
  className,
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex-wrap">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{title}</CardTitle>
            <DataStatusPill status={dataStatus} compact />
          </div>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {actions}
          {onExportCsv ? (
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex h-7 items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-[11px] font-medium text-[#475569] hover:border-[#CBD5E1] hover:bg-white hover:text-[#0F172A]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>CSV</span>
            </button>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="p-4">
        {children}
        {footerNote ? (
          <p className="mt-2 border-t border-[#E2E8F0] pt-2 text-[11px] text-[#64748B]">
            {footerNote}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
