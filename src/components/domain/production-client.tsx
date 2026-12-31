"use client";

import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { BarComparisonChart } from "@/components/viz/bar-comparison-chart";
import { ChartCard } from "@/components/viz/chart-card";
import { TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";
import { TimeSeriesChart } from "@/components/viz/time-series-chart";
import { computeControlTowerSummary, downloadCsv, getFilteredProcesses } from "@/lib/demo/selectors";
import type { DemoProcessInstance } from "@/lib/demo/types";

const PROCESS_SPECIFIC_METRICS: Record<string, { label: string; value: string; note: string }[]> = {
  spinning: [
    { label: "Grams / Spindle / Shift", value: "108.4 g", note: "40s Combed Cotton (Demo)" },
    { label: "End Breaks / 1000 SH", value: "18.2", note: "Target <= 16.0" },
    { label: "Yarn Count (Ne)", value: "39.8 Ne", note: "CV% within tolerance" },
  ],
  weaving: [
    { label: "Loom Efficiency", value: "87.6%", note: "Target 92.0% (LM-02 dip)" },
    { label: "Avg Picks / Min", value: "892 ppm", note: "Air-Jet fleet mean" },
    { label: "Warp / Weft Stops", value: "3.9 / 100k", note: "Elevated on Shift B" },
  ],
  knitting: [
    { label: "Courses / cm", value: "18.4", note: "Single jersey 160 GSM" },
    { label: "Machine Efficiency", value: "90.2%", note: "Above 89.0% target" },
    { label: "Needle Break Rate", value: "0.7 / roll", note: "Stable" },
  ],
  dyeing: [
    { label: "Right-First-Time", value: "85.4%", note: "Target 90.0% (DYE-408)" },
    { label: "Liquor Ratio", value: "1 : 5.4", note: "Soft-Flow iMaster" },
    { label: "Mean Shade Delta-E", value: "0.94", note: "Batch 408 hit 1.60" },
  ],
  garment_manufacturing: [
    { label: "Line Efficiency", value: "71.8%", note: "Target 74.0%" },
    { label: "SAM Produced", value: "48,620", note: "7-day cumulative Demo" },
    { label: "DHU (Defects/100)", value: "3.4", note: "Seam tension drift" },
  ],
};

export function ProductionClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const [selectedProcessModel, setSelectedProcessModel] = useState("weaving");

  const summary = useMemo(() => computeControlTowerSummary(filters), [filters]);
  const processes = useMemo(() => getFilteredProcesses(filters), [filters]);

  const columns: DataTableColumn<DemoProcessInstance>[] = [
    { key: "name", header: "Process", sortable: true, sortValue: (r) => r.name, render: (r) => <span className="font-semibold text-[#1E2A5A]">{r.name}</span> },
    { key: "unit", header: "Native Unit", render: (r) => <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px]">{r.unit}</code> },
    { key: "planned", header: "Planned", align: "right", sortable: true, sortValue: (r) => r.plannedOutput, render: (r) => r.plannedOutput.toLocaleString("en-US") },
    { key: "actual", header: "Actual", align: "right", sortable: true, sortValue: (r) => r.actualOutput, render: (r) => <span className="font-semibold">{r.actualOutput.toLocaleString("en-US")}</span> },
    { key: "eff", header: "Eff %", align: "right", sortable: true, sortValue: (r) => r.actualEfficiencyPct, render: (r) => <Badge tone={r.actualEfficiencyPct >= r.targetEfficiencyPct ? "success" : "warning"}>{r.actualEfficiencyPct}%</Badge> },
    { key: "rework", header: "Rework %", align: "right", render: (r) => `${r.reworkPct}%` },
    { key: "waste", header: "Waste %", align: "right", render: (r) => `${r.wastePct}%` },
    { key: "downtime", header: "Downtime (min)", align: "right", sortable: true, sortValue: (r) => r.downtimeMinutes, render: (r) => `${r.downtimeMinutes}` },
  ];

  const modelMetrics = PROCESS_SPECIFIC_METRICS[selectedProcessModel] ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Production Intelligence"
        description="Process-specific production performance — comparing planned vs actual output, shift efficiency, downtime, waste, and rework without applying a generic KPI model across spinning, weaving, knitting, dyeing, and garment lines."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <div className="space-y-3">
        <Tabs
          tabs={[
            { id: "spinning", label: "Spinning Model" },
            { id: "weaving", label: "Weaving Model" },
            { id: "knitting", label: "Knitting Model" },
            { id: "dyeing", label: "Dyeing Model" },
            { id: "garment_manufacturing", label: "Garment Model" },
          ]}
          activeId={selectedProcessModel}
          onChange={setSelectedProcessModel}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {modelMetrics.map((m) => (
            <KpiCard key={m.label} title={m.label} value={m.value} subtitle={m.note} dataStatus="demo" />
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Planned vs Actual Trend"
          subtitle="Daily output variance across active shift & process filters"
          dataStatus="demo"
          onExportCsv={() =>
            downloadCsv(
              "texnexa-production-processes-demo.csv",
              ["Process", "Unit", "Planned", "Actual", "Efficiency %", "Rework %", "Waste %", "Downtime Min"],
              processes.map((p) => [p.name, p.unit, p.plannedOutput, p.actualOutput, p.actualEfficiencyPct, p.reworkPct, p.wastePct, p.downtimeMinutes]),
            )
          }
        >
          <TimeSeriesChart
            labels={summary.dailyTrend.map((d) => d.label)}
            series={[
              { name: "Actual", data: summary.dailyTrend.map((d) => d.actual), color: TEXNEXA_CHART_COLORS.indigo, area: true },
              { name: "Planned", data: summary.dailyTrend.map((d) => d.planned), color: TEXNEXA_CHART_COLORS.teal, dashed: true },
            ]}
            height={260}
          />
        </ChartCard>

        <ChartCard
          title="Efficiency by Shift"
          subtitle="Cross-shift variance highlights handover gaps"
          dataStatus="demo"
        >
          <BarComparisonChart
            labels={summary.shiftComparison.map((s) => s.shift)}
            series={[
              { name: "Efficiency %", data: summary.shiftComparison.map((s) => s.efficiencyPct), color: TEXNEXA_CHART_COLORS.teal },
            ]}
            unit="%"
            height={260}
          />
        </ChartCard>
      </div>

      <DataTable
        data={processes}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={10}
        searchPlaceholder="Search process name..."
        searchFilter={(r, q) => r.name.toLowerCase().includes(q)}
      />
    </div>
  );
}
