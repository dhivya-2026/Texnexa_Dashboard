"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DEMO_DATASETS, DEMO_MODELS } from "@/lib/demo/dataset";
import type { DemoDatasetItem, DemoModelItem } from "@/lib/demo/types";
import { hasPermission } from "@/lib/rbac";
import { formatTimestamp } from "@/lib/utils";

export function DataAiClient() {
  const { previewRole, supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"models" | "datasets">("models");

  const allowed = hasPermission(previewRole, "data_ai:manage");

  const modelCols: DataTableColumn<DemoModelItem>[] = [
    { key: "name", header: "Model", render: (r) => <div><div className="font-semibold text-[#0F172A]">{r.name}</div><div className="text-[11px] font-mono text-[#64748B]">{r.version}</div></div> },
    { key: "task", header: "Task Type", render: (r) => <Badge tone="neutral">{r.taskType.replaceAll("_", " ")}</Badge> },
    { key: "status", header: "Deployment Gate", render: (r) => <Badge tone={r.deploymentStatus === "evaluating" ? "warning" : "neutral"}>{r.deploymentStatus}</Badge> },
    { key: "provider", header: "Runtime Interface", render: (r) => r.provider },
    { key: "limits", header: "Limitations", render: (r) => <span className="text-[11px] text-[#64748B]">{r.limitations}</span> },
    { key: "updated", header: "Updated", render: (r) => <span className="text-[11px] tabular-nums">{formatTimestamp(r.updatedAt)}</span> },
  ];

  const dsCols: DataTableColumn<DemoDatasetItem>[] = [
    { key: "name", header: "Dataset", render: (r) => <div><div className="font-semibold text-[#0F172A]">{r.name}</div><div className="text-[11px] font-mono text-[#64748B]">{r.version}</div></div> },
    { key: "process", header: "Process", render: (r) => <Badge tone="neutral">{r.processCode.replaceAll("_", " ")}</Badge> },
    { key: "count", header: "Items", align: "right", sortable: true, sortValue: (r) => r.itemCount, render: (r) => <span className="font-semibold tabular-nums">{r.itemCount.toLocaleString("en-US")}</span> },
    { key: "ann", header: "Annotation", render: (r) => <Badge tone={r.annotationStatus === "reviewed" ? "teal" : "neutral"}>{r.annotationStatus}</Badge> },
    { key: "ver", header: "QA Verification", render: (r) => <Badge tone={r.verificationStatus === "partial" ? "warning" : "neutral"}>{r.verificationStatus}</Badge> },
    { key: "updated", header: "Updated", render: (r) => <span className="text-[11px] tabular-nums">{formatTimestamp(r.updatedAt)}</span> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data & AI Management"
        description="Model registry, version traceability, dataset annotation QA, and pipeline governance. Restricted to AI / System Administrators via PostgreSQL RLS."
        dataStatus="demo"
        stageTag="Admin Restricted"
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      {!allowed ? (
        <div className="flex items-start gap-2.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <strong>Role Restricted View:</strong> The currently previewed role does not hold{" "}
            <code>data_ai:manage</code>. Switch to <strong>AI / System Administrator</strong> in
            the profile menu to preview technical management screens.
          </div>
        </div>
      ) : (
        <>
          <Tabs
            tabs={[
              { id: "models", label: "Model Registry & Versions", count: DEMO_MODELS.length },
              { id: "datasets", label: "Dataset Catalogue", count: DEMO_DATASETS.length },
            ]}
            activeId={tab}
            onChange={setTab}
          />
          {tab === "models" ? (
            <DataTable data={DEMO_MODELS} columns={modelCols} rowKey={(r) => r.id} />
          ) : (
            <DataTable data={DEMO_DATASETS} columns={dsCols} rowKey={(r) => r.id} />
          )}
        </>
      )}
    </div>
  );
}
