"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, RefreshCw, Video, XCircle } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { DefectSeverityBadge, VerificationBadge } from "@/components/ui/status-badge";
import { Tabs } from "@/components/ui/tabs";
import { ChartCard } from "@/components/viz/chart-card";
import { ParetoChart } from "@/components/viz/pareto-chart";
import { DEMO_DEFECT_CATALOG } from "@/lib/demo/dataset";
import { getFilteredDetections } from "@/lib/demo/selectors";
import type { DemoAiDetection, DemoDefectCatalogItem } from "@/lib/demo/types";
import { formatTimestamp } from "@/lib/utils";
import type { VerificationStatus } from "@/types/domain";

interface VerificationOverride {
  status: VerificationStatus;
  verifiedLabel: string;
  verifiedBy: string;
  notes: string;
  verifiedAt: string;
}

export function QualityClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"queue" | "overview" | "catalog">("queue");
  const [overrides, setOverrides] = useState<Record<string, VerificationOverride>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reclassLabel, setReclassLabel] = useState("Loose Tension Seam");
  const [noteInput, setNoteInput] = useState("");

  const detections = useMemo(() => getFilteredDetections(filters), [filters]);

  const enriched = useMemo(
    () =>
      detections.map((d) => {
        const ov = overrides[d.id];
        return {
          ...d,
          verificationStatus: ov?.status ?? d.initialVerificationStatus,
          verifiedBy: ov?.verifiedBy ?? d.initialVerifiedBy,
          verifiedLabel: ov?.verifiedLabel ?? d.initialVerifiedLabel,
          verificationNotes: ov?.notes ?? d.initialNotes,
        };
      }),
    [detections, overrides],
  );

  type EnrichedDetection = (typeof enriched)[number];

  const selected = enriched.find((d) => d.id === selectedId) ?? enriched[0] ?? null;

  const counts = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let rejected = 0;
    let reclassified = 0;
    for (const d of enriched) {
      if (d.verificationStatus === "pending" || d.verificationStatus === "needs_review") pending += 1;
      else if (d.verificationStatus === "confirmed") confirmed += 1;
      else if (d.verificationStatus === "rejected") rejected += 1;
      else if (d.verificationStatus === "reclassified") reclassified += 1;
    }
    return { pending, confirmed, rejected, reclassified };
  }, [enriched]);

  const recordDecision = (det: DemoAiDetection, status: VerificationStatus, label?: string) => {
    setOverrides((prev) => ({
      ...prev,
      [det.id]: {
        status,
        verifiedLabel: label ?? det.predictedLabel,
        verifiedBy: "QA Reviewer (Session Demo)",
        notes: noteInput.trim() || `Marked ${status} in local Stage 3 Demo Verification Queue.`,
        verifiedAt: new Date().toISOString(),
      },
    }));
    setNoteInput("");
  };

  const detectionColumns: DataTableColumn<EnrichedDetection>[] = [
    {
      key: "id",
      header: "Detection",
      render: (r) => (
        <div>
          <div className="font-semibold text-[#1E2A5A] tabular-nums">{r.id}</div>
          <div className="text-[10px] text-[#64748B]">{r.frameRef}</div>
        </div>
      ),
    },
    {
      key: "predicted",
      header: "AI Prediction (Immutable)",
      render: (r) => (
        <div>
          <div className="font-medium text-[#0F172A]">{r.predictedLabel}</div>
          <div className="text-[10px] text-[#64748B]">
            <code className="text-[10px]">{r.modelVersion}</code> · {Math.round(r.confidence * 100)}% conf
          </div>
        </div>
      ),
    },
    { key: "severity", header: "Severity", render: (r) => <DefectSeverityBadge severity={r.predictedSeverity} /> },
    { key: "machine", header: "Machine / Time", render: (r) => <span className="tabular-nums text-[11px]">{r.machineCode} · {r.videoTimestampSec !== null ? `${r.videoTimestampSec}s` : "Image"}</span> },
    { key: "verification", header: "Human Verification", render: (r) => <VerificationBadge status={r.verificationStatus} /> },
  ];

  const catalogColumns: DataTableColumn<DemoDefectCatalogItem>[] = [
    { key: "code", header: "Code", render: (r) => <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#1E2A5A]">{r.code}</code> },
    { key: "name", header: "Defect Category", sortable: true, sortValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "process", header: "Process", render: (r) => <Badge tone="neutral">{r.processCode.replaceAll("_", " ")}</Badge> },
    { key: "severity", header: "Default Severity", render: (r) => <DefectSeverityBadge severity={r.defaultSeverity} /> },
    { key: "count", header: "7d Count (Demo)", align: "right", sortable: true, sortValue: (r) => r.count7d, render: (r) => <span className="font-semibold tabular-nums">{r.count7d}</span> },
    { key: "desc", header: "Definition", render: (r) => <span className="text-[11px] text-[#64748B]">{r.description}</span> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quality Intelligence"
        description="Manage inspection records, defect catalogues, and human verification queues. Original AI model predictions are never overwritten when an inspector confirms, rejects, or reclassifies a detection."
        dataStatus={supabaseConfigured ? "live" : "demo"}
        actions={
          <Link
            href="/quality/video"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 text-xs font-medium text-white hover:bg-[#0C625B]"
          >
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Video Intelligence</span>
          </Link>
        }
      />

      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="AI Detections (Total)" value={String(enriched.length)} subtitle="Candidate model outputs" dataStatus="demo" />
        <KpiCard title="Pending Human Review" value={String(counts.pending)} subtitle="Unverified queue" dataStatus="demo" />
        <KpiCard title="Confirmed Defects" value={String(counts.confirmed)} subtitle="Verified by inspector" dataStatus="demo" />
        <KpiCard title="Rejected / Reclassified" value={String(counts.rejected + counts.reclassified)} subtitle="False positives & corrections" dataStatus="demo" />
      </div>

      <Tabs
        tabs={[
          { id: "queue", label: "Human Verification Queue", count: enriched.length },
          { id: "overview", label: "Quality Pareto & Analytics" },
          { id: "catalog", label: "Defect Catalogue", count: DEMO_DEFECT_CATALOG.length },
        ]}
        activeId={tab}
        onChange={setTab}
      />

      {tab === "queue" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <DataTable
              data={enriched}
              columns={detectionColumns}
              rowKey={(r) => r.id}
              selectedRowKey={selected?.id ?? null}
              onRowClick={(r) => setSelectedId(r.id)}
              searchPlaceholder="Search detection label, machine, frame..."
              searchFilter={(r, q) =>
                r.predictedLabel.toLowerCase().includes(q) ||
                r.machineCode.toLowerCase().includes(q) ||
                r.frameRef.toLowerCase().includes(q)
              }
            />
          </div>

          <div className="rounded-md border border-[#E2E8F0] bg-white p-4">
            {selected ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Verification Inspector · {selected.id}
                    </div>
                    <h2 className="mt-0.5 text-sm font-bold text-[#0F172A]">
                      {selected.predictedLabel}
                    </h2>
                  </div>
                  <VerificationBadge status={selected.verificationStatus} />
                </div>

                {/* Schematic candidate frame viewer (honest placeholder — no fake photo) */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded border border-[#CBD5E1] bg-[repeating-linear-gradient(0deg,#F1F5F9,#F1F5F9_8px,#E2E8F0_8px,#E2E8F0_9px),repeating-linear-gradient(90deg,transparent,transparent_12px,rgba(30,42,90,0.06)_12px,rgba(30,42,90,0.06)_13px)]">
                  <div
                    style={{
                      left: `${selected.bbox.x * 100}%`,
                      top: `${selected.bbox.y * 100}%`,
                      width: `${selected.bbox.w * 100}%`,
                      height: `${selected.bbox.h * 100}%`,
                    }}
                    className="absolute border-2 border-[#DC2626] bg-[#DC2626]/10"
                  >
                    <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-[#DC2626] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                      {Math.round(selected.confidence * 100)}% {selected.predictedLabel}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#475569] border border-[#E2E8F0]">
                    Demo frame schematic · {selected.frameRef} (no private bucket linked)
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <dt className="text-[#64748B]">Model Version</dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#0F172A]">{selected.modelVersion}</dd>
                  </div>
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <dt className="text-[#64748B]">Confidence</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">{Math.round(selected.confidence * 100)}%</dd>
                  </div>
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <dt className="text-[#64748B]">Detected At</dt>
                    <dd className="mt-0.5 text-[#0F172A] tabular-nums">{formatTimestamp(selected.detectedAt)}</dd>
                  </div>
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <dt className="text-[#64748B]">Human Label</dt>
                    <dd className="mt-0.5 font-medium text-[#0F766E]">{selected.verifiedLabel ?? "—"}</dd>
                  </div>
                </dl>

                {selected.verificationNotes ? (
                  <p className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[11px] text-[#475569]">
                    <strong>Note:</strong> {selected.verificationNotes}
                  </p>
                ) : null}

                <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Optional inspector note (local session only until DB wired)..."
                    className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E2A5A] focus:bg-white focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" variant="danger" onClick={() => recordDecision(selected, "confirmed")}>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Confirm Defect
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => recordDecision(selected, "rejected")}>
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Reject (FP)
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Reclassify label"
                      value={reclassLabel}
                      onChange={(e) => setReclassLabel(e.target.value)}
                      className="h-8 flex-1 rounded-md border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A]"
                    >
                      {DEMO_DEFECT_CATALOG.map((d) => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                      <option value="Loose Tension Seam">Loose Tension Seam</option>
                    </select>
                    <Button size="sm" variant="teal" onClick={() => recordDecision(selected, "reclassified", reclassLabel)}>
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reclassify
                    </Button>
                  </div>
                  <p className="text-[10px] text-[#64748B]">
                    Local session action: original AI prediction stays immutable. Persists to{" "}
                    <code>verification_decisions</code> once Supabase is linked.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">Select a detection row to review.</p>
            )}
          </div>
        </div>
      ) : tab === "overview" ? (
        <ChartCard
          title="Defect Category Pareto Analysis"
          subtitle="Distribution of logged defect categories across active textile processes (Demo)"
          dataStatus="demo"
        >
          <ParetoChart
            items={DEMO_DEFECT_CATALOG.map((d) => ({ label: d.name.split(" / ")[0] ?? d.name, count: d.count7d }))}
            height={320}
          />
        </ChartCard>
      ) : (
        <DataTable
          data={DEMO_DEFECT_CATALOG}
          columns={catalogColumns}
          rowKey={(r) => r.id}
          searchPlaceholder="Search defect code or name..."
          searchFilter={(r, q) => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)}
        />
      )}
    </div>
  );
}
