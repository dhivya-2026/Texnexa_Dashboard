"use client";

import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { BarComparisonChart } from "@/components/viz/bar-comparison-chart";
import { ChartCard } from "@/components/viz/chart-card";
import { ControlChart } from "@/components/viz/control-chart";
import { TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";
import { HeatmapChart } from "@/components/viz/heatmap-chart";
import { ParetoChart } from "@/components/viz/pareto-chart";
import { ScatterChart } from "@/components/viz/scatter-chart";
import { TimeSeriesChart } from "@/components/viz/time-series-chart";
import { DEMO_DEFECT_CATALOG } from "@/lib/demo/dataset";
import {
  computeControlTowerSummary,
  downloadCsv,
  getFilteredMachines,
  getFilteredProcesses,
} from "@/lib/demo/selectors";

export function AnalyticsClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"timeseries" | "pareto" | "heatmap">("timeseries");

  const summary = useMemo(() => computeControlTowerSummary(filters), [filters]);
  const processes = useMemo(() => getFilteredProcesses(filters), [filters]);
  const machines = useMemo(() => getFilteredMachines(filters), [filters]);

  const heatmapProcesses = processes.slice(0, 6);
  const heatmapValues = useMemo(() => {
    const shiftOffsets = [1.8, -0.6, -3.1];
    const pts: [number, number, number][] = [];
    heatmapProcesses.forEach((p, yIdx) => {
      shiftOffsets.forEach((off, xIdx) => {
        pts.push([xIdx, yIdx, Number(Math.max(60, Math.min(99, p.actualEfficiencyPct + off)).toFixed(1))]);
      });
    });
    return pts;
  }, [heatmapProcesses]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics & Reports"
        description="TexNexa Visualisation Engine built on Apache ECharts — time-series trends, zoom/pan, Statistical Process Control (SPC) bounds, Pareto distributions, heatmaps, scatter analysis, and CSV exports."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <Tabs
        tabs={[
          { id: "timeseries", label: "Time-Series & SPC Control" },
          { id: "pareto", label: "Pareto & Shift Comparison" },
          { id: "heatmap", label: "Efficiency Heatmap & Correlation" },
        ]}
        activeId={tab}
        onChange={setTab}
      />

      {tab === "timeseries" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Production Output Trend (Zoom & Pan)"
            subtitle="Explore daily fluctuations between actual and planned output"
            dataStatus="demo"
            onExportCsv={() =>
              downloadCsv(
                "texnexa-analytics-output-demo.csv",
                ["Date", "Planned", "Actual", "Efficiency %"],
                summary.dailyTrend.map((d) => [d.date, d.planned, d.actual, d.efficiencyPct]),
              )
            }
          >
            <TimeSeriesChart
              labels={summary.dailyTrend.map((d) => d.label)}
              series={[
                { name: "Actual", data: summary.dailyTrend.map((d) => d.actual), color: TEXNEXA_CHART_COLORS.indigo, area: true },
                { name: "Planned", data: summary.dailyTrend.map((d) => d.planned), color: TEXNEXA_CHART_COLORS.teal, dashed: true },
              ]}
              enableZoom
              height={290}
            />
          </ChartCard>

          <ChartCard
            title="SPC Control Chart — Defect Rate (%)"
            subtitle="Red points exceed Upper Control Limit (UCL 3.0%)"
            dataStatus="demo"
          >
            <ControlChart
              labels={summary.dailyTrend.map((d) => d.label)}
              values={summary.dailyTrend.map((d) => d.defectRatePct)}
              cl={1.9}
              ucl={3.0}
              lcl={0.8}
              unit="%"
              seriesName="Daily Defect Rate"
              height={290}
            />
          </ChartCard>
        </div>
      ) : tab === "pareto" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Defect Category Pareto"
            subtitle="Prioritise highest-impact quality root causes"
            dataStatus="demo"
          >
            <ParetoChart
              items={DEMO_DEFECT_CATALOG.map((d) => ({ label: d.name.split(" / ")[0] ?? d.name, count: d.count7d }))}
              height={300}
            />
          </ChartCard>

          <ChartCard
            title="Shift Output & Defect Rate Comparison"
            subtitle="Cross-shift variance side-by-side"
            dataStatus="demo"
          >
            <BarComparisonChart
              labels={summary.shiftComparison.map((s) => s.shift)}
              series={[
                { name: "Efficiency %", data: summary.shiftComparison.map((s) => s.efficiencyPct), color: TEXNEXA_CHART_COLORS.indigo },
                { name: "Defect Rate %", data: summary.shiftComparison.map((s) => s.defectRatePct), color: TEXNEXA_CHART_COLORS.critical },
              ]}
              unit="%"
              height={300}
            />
          </ChartCard>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Process × Shift Efficiency Heatmap"
            subtitle="Spot shift handover or night-shift bottlenecks immediately"
            dataStatus="demo"
          >
            <HeatmapChart
              xLabels={["Shift A", "Shift B", "Shift C"]}
              yLabels={heatmapProcesses.map((p) => p.name)}
              values={heatmapValues}
              min={70}
              max={98}
              unit="%"
              height={300}
            />
          </ChartCard>

          <ChartCard
            title="Machine Vibration vs Downtime Correlation"
            subtitle="Does elevated RMS vibration correlate with 7-day downtime?"
            dataStatus="demo"
          >
            <ScatterChart
              points={machines.map((m) => ({
                name: `${m.assetCode} — ${m.name}`,
                x: m.vibrationMmS,
                y: m.downtimeMinutes7d,
                flagged: m.vibrationMmS > 4 || m.downtimeMinutes7d > 140,
              }))}
              xLabel="RMS Vibration (mm/s)"
              yLabel="7d Downtime (min)"
              height={300}
            />
          </ChartCard>
        </div>
      )}
    </div>
  );
}
