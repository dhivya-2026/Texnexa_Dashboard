"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Cpu,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { DemoBanner } from "@/components/ui/demo-banner";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { AlertStatusBadge, MachineStatusBadge, SeverityBadge } from "@/components/ui/status-badge";
import { BarComparisonChart } from "@/components/viz/bar-comparison-chart";
import { ChartCard } from "@/components/viz/chart-card";
import { TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";
import { ParetoChart } from "@/components/viz/pareto-chart";
import { TimeSeriesChart } from "@/components/viz/time-series-chart";
import { DEMO_DEFECT_CATALOG } from "@/lib/demo/dataset";
import {
  computeControlTowerSummary,
  downloadCsv,
  getFilteredActivity,
  getFilteredAlerts,
  getFilteredDetections,
  getFilteredMachines,
  getFilteredProcesses,
} from "@/lib/demo/selectors";
import { formatTimestamp } from "@/lib/utils";

export function ControlTowerClient() {
  const { filters, supabaseConfigured } = useWorkspace();

  const summary = useMemo(() => computeControlTowerSummary(filters), [filters]);
  const processes = useMemo(() => getFilteredProcesses(filters), [filters]);
  const machines = useMemo(() => getFilteredMachines(filters), [filters]);
  const alerts = useMemo(() => getFilteredAlerts(filters), [filters]);
  const detections = useMemo(() => getFilteredDetections(filters), [filters]);
  const activities = useMemo(() => getFilteredActivity(filters), [filters]);

  const statusCounts = useMemo(() => {
    const counts = {
      running: 0,
      idle: 0,
      setup: 0,
      maintenance: 0,
      fault: 0,
      offline: 0,
    };
    for (const m of machines) {
      if (m.status in counts) counts[m.status as keyof typeof counts] += 1;
    }
    return counts;
  }, [machines]);

  const defectPareto = useMemo(() => {
    const relevant =
      filters.processCode === "all"
        ? DEMO_DEFECT_CATALOG
        : DEMO_DEFECT_CATALOG.filter((d) => d.processCode === filters.processCode);
    return (relevant.length > 0 ? relevant : DEMO_DEFECT_CATALOG).map((d) => ({
      label: d.name.split(" / ")[0] ?? d.name,
      count: d.count7d,
    }));
  }, [filters.processCode]);

  const aiObservations = useMemo(
    () =>
      detections
        .filter((d) => d.initialVerificationStatus !== "rejected")
        .slice(0, 4),
    [detections],
  );

  const eventAnnotations = useMemo(
    () =>
      summary.dailyTrend
        .map((d, idx) => (d.eventNote ? { index: idx, label: d.eventNote } : null))
        .filter((x): x is { index: number; label: string } => x !== null),
    [summary.dailyTrend],
  );

  const outputGapPct =
    summary.totalPlannedUnits > 0
      ? Number((((summary.totalActualUnits - summary.totalPlannedUnits) / summary.totalPlannedUnits) * 100).toFixed(1))
      : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Manufacturing Control Tower"
        description="Unified operational intelligence across production output, quality verification, machine health, alerts, and evidence-backed observations. Use the context filters above to slice by factory, department, process, machine, range, or shift."
        dataStatus={supabaseConfigured ? "live" : "demo"}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/analytics"
              className="inline-flex h-8 items-center rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              Analytics
            </Link>
            <Link
              href="/quality/video"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 text-xs font-medium text-white hover:bg-[#0C625B]"
            >
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Video Workspace</span>
            </Link>
          </div>
        }
      />

      <DemoBanner supabaseConfigured={supabaseConfigured} />

      {/* 6 Primary KPI Cards */}
      <section aria-label="Primary manufacturing KPIs" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          title="Production Output"
          value={summary.totalActualUnits.toLocaleString("en-US")}
          unit="units"
          delta={outputGapPct !== null ? `${outputGapPct >= 0 ? "+" : ""}${outputGapPct}% vs plan` : undefined}
          deltaTone={outputGapPct !== null && outputGapPct >= -2 ? "positive" : "negative"}
          subtitle={`Plan: ${summary.totalPlannedUnits.toLocaleString("en-US")} (mixed UOM)`}
          dataStatus="demo"
        />
        <KpiCard
          title="Avg Efficiency"
          value={summary.avgEfficiencyPct !== null ? summary.avgEfficiencyPct.toFixed(1) : null}
          unit="%"
          delta={summary.avgEfficiencyPct !== null && summary.avgEfficiencyPct >= 88 ? "On Target" : "Below Target"}
          deltaTone={summary.avgEfficiencyPct !== null && summary.avgEfficiencyPct >= 88 ? "positive" : "negative"}
          subtitle="Weighted across active processes"
          dataStatus="demo"
        />
        <KpiCard
          title="Quality Pass Rate"
          value={summary.qualityPassPct !== null ? summary.qualityPassPct.toFixed(2) : null}
          unit="%"
          subtitle="Inverse of inspected defect rate"
          dataStatus="demo"
        />
        <KpiCard
          title="Defect Rate"
          value={summary.defectRatePct !== null ? summary.defectRatePct.toFixed(2) : null}
          unit="%"
          delta={`${summary.pendingVerificationsCount} pending QA`}
          deltaTone={summary.pendingVerificationsCount > 0 ? "neutral" : "positive"}
          subtitle="Pending AI vs verified separated"
          dataStatus="demo"
        />
        <KpiCard
          title="Machine Availability"
          value={summary.machineAvailabilityPct !== null ? summary.machineAvailabilityPct.toFixed(1) : null}
          unit="%"
          delta={`${summary.runningMachines}/${summary.totalMachines} running`}
          deltaTone={statusCounts.fault > 0 ? "negative" : "positive"}
          subtitle="Registered asset heartbeats"
          dataStatus="demo"
        />
        <KpiCard
          title="Downtime"
          value={summary.totalDowntimeMinutes.toLocaleString("en-US")}
          unit="min"
          delta={`${summary.openAlertsCount} open alerts`}
          deltaTone={summary.criticalAlertsCount > 0 ? "negative" : "neutral"}
          subtitle="Cumulative in selected window"
          dataStatus="demo"
        />
      </section>

      {/* Row 2: Production Overview & Shift Comparison */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Actual vs Planned Output Trend"
          subtitle="Is production keeping pace with plan, and which events coincided with dips?"
          dataStatus="demo"
          onExportCsv={() =>
            downloadCsv(
              "texnexa-production-trend-demo.csv",
              ["Date", "Planned", "Actual", "Efficiency %", "Defect Rate %", "Downtime Min", "Event"],
              summary.dailyTrend.map((d) => [
                d.date,
                d.planned,
                d.actual,
                d.efficiencyPct,
                d.defectRatePct,
                d.downtimeMinutes,
                d.eventNote ?? "",
              ]),
            )
          }
          footerNote="Mixed-unit rollup shown for Control Tower index; filter by a single process or open Production Intelligence for native kg/m/pcs units."
        >
          <TimeSeriesChart
            labels={summary.dailyTrend.map((d) => d.label)}
            series={[
              {
                name: "Actual Output",
                data: summary.dailyTrend.map((d) => d.actual),
                color: TEXNEXA_CHART_COLORS.indigo,
                area: true,
              },
              {
                name: "Planned Output",
                data: summary.dailyTrend.map((d) => d.planned),
                color: TEXNEXA_CHART_COLORS.teal,
                dashed: true,
              },
            ]}
            annotations={eventAnnotations}
            height={265}
          />
        </ChartCard>

        <ChartCard
          title="Shift-Wise Output Comparison"
          subtitle="How do Shifts A, B, and C compare in volume?"
          dataStatus="demo"
          footerNote="Night shift (Shift C) historically shows elevated downtime and defect variance."
        >
          <BarComparisonChart
            labels={summary.shiftComparison.map((s) => s.shift)}
            series={[
              { name: "Actual", data: summary.shiftComparison.map((s) => s.actual), color: TEXNEXA_CHART_COLORS.indigo },
              { name: "Planned", data: summary.shiftComparison.map((s) => s.planned), color: TEXNEXA_CHART_COLORS.slateLight },
            ]}
            height={265}
          />
        </ChartCard>
      </div>

      {/* Row 3: Quality Overview — Defect Trend + Pareto */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Defect Rate & Downtime Trend"
          subtitle="Are quality deviations rising alongside machine stoppages?"
          dataStatus="demo"
        >
          <TimeSeriesChart
            labels={summary.dailyTrend.map((d) => d.label)}
            series={[
              {
                name: "Defect Rate (%)",
                data: summary.dailyTrend.map((d) => d.defectRatePct),
                color: TEXNEXA_CHART_COLORS.critical,
                area: true,
                yAxisIndex: 0,
              },
              {
                name: "Downtime (min)",
                data: summary.dailyTrend.map((d) => d.downtimeMinutes),
                color: TEXNEXA_CHART_COLORS.warning,
                type: "bar",
                yAxisIndex: 1,
              },
            ]}
            yAxisUnit="%"
            secondaryAxisUnit="m"
            height={250}
          />
        </ChartCard>

        <ChartCard
          title="Defect Category Pareto (7-Day Demo)"
          subtitle="Which defect categories drive ~80% of inspection findings?"
          dataStatus="demo"
          onExportCsv={() =>
            downloadCsv(
              "texnexa-defect-pareto-demo.csv",
              ["Category", "Count"],
              defectPareto.map((i) => [i.label, i.count]),
            )
          }
        >
          <ParetoChart items={defectPareto} height={250} />
        </ChartCard>
      </div>

      {/* Row 4: Process-Wise Comparison + Machine Health */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Process-Wise Efficiency vs Target"
          subtitle="Which textile processes are deviating from expected efficiency?"
          dataStatus="demo"
          actions={
            <Link
              href="/production"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E2A5A] hover:underline"
            >
              <span>Process details</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          }
        >
          <BarComparisonChart
            labels={processes.map((p) => p.name)}
            series={[
              { name: "Actual %", data: processes.map((p) => p.actualEfficiencyPct), color: TEXNEXA_CHART_COLORS.teal },
              { name: "Target %", data: processes.map((p) => p.targetEfficiencyPct), color: TEXNEXA_CHART_COLORS.slateLight },
            ]}
            horizontal
            unit="%"
            height={Math.max(240, processes.length * 32)}
          />
        </ChartCard>

        <Card>
          <CardHeader>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Machine Health</CardTitle>
                <DataStatusPill status="demo" compact />
              </div>
              <CardDescription>Operating status across {machines.length} filtered assets</CardDescription>
            </div>
            <Link
              href="/machines"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E2A5A] hover:underline"
            >
              <span>Registry</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded border border-[#BBF7D0] bg-[#F0FDF4] p-2">
                <div className="text-lg font-bold text-[#166534] tabular-nums">{statusCounts.running}</div>
                <div className="text-[10px] font-medium text-[#166534]">Running</div>
              </div>
              <div className="rounded border border-[#FDE68A] bg-[#FFFBEB] p-2">
                <div className="text-lg font-bold text-[#92400E] tabular-nums">
                  {statusCounts.idle + statusCounts.setup + statusCounts.maintenance}
                </div>
                <div className="text-[10px] font-medium text-[#92400E]">Idle / Maint</div>
              </div>
              <div className="rounded border border-[#FECACA] bg-[#FEF2F2] p-2">
                <div className="text-lg font-bold text-[#991B1B] tabular-nums">
                  {statusCounts.fault + statusCounts.offline}
                </div>
                <div className="text-[10px] font-medium text-[#991B1B]">Fault / Off</div>
              </div>
            </div>

            <div className="space-y-2.5">
              {machines
                .filter((m) => m.status === "fault" || m.status === "offline" || m.status === "maintenance" || m.vibrationMmS > 4)
                .slice(0, 4)
                .map((m) => (
                  <div
                    key={m.id}
                    className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#0F172A]">
                          {m.assetCode} · {m.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                          {m.temperatureC}°C · {m.vibrationMmS} mm/s · Avail {m.availabilityPct}%
                        </div>
                      </div>
                      <MachineStatusBadge status={m.status} />
                    </div>
                    <ProgressBar
                      value={m.availabilityPct}
                      tone={m.availabilityPct < 85 ? "critical" : m.availabilityPct < 92 ? "warning" : "success"}
                      className="mt-2"
                    />
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Operational Alerts, Candidate AI Observations & Recent Activity */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Operational Alerts</CardTitle>
                <DataStatusPill status="demo" compact />
              </div>
              <CardDescription>Prioritised deviations requiring investigation</CardDescription>
            </div>
            <Link
              href="/alerts"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E2A5A] hover:underline"
            >
              <span>All alerts</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#E2E8F0] p-0">
            {alerts.length === 0 ? (
              <p className="p-4 text-xs text-[#64748B]">No alerts match the current filters.</p>
            ) : (
              alerts.slice(0, 5).map((alert) => (
                <Link
                  key={alert.id}
                  href="/alerts"
                  className="block px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                      {alert.alertCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={alert.severity} />
                      <AlertStatusBadge status={alert.status} />
                    </div>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#0F172A]">{alert.title}</div>
                  <div className="mt-0.5 text-[11px] text-[#64748B]">
                    {alert.machineCode ? `${alert.machineCode} · ` : ""}
                    {formatTimestamp(alert.detectedAt)}
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-1">
          <CardHeader>
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <CardTitle>AI Candidate Observations</CardTitle>
              </div>
              <CardDescription>Unverified model outputs separated from human decisions</CardDescription>
            </div>
            <DataStatusPill status="demo" compact />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {aiObservations.length === 0 ? (
              <p className="text-xs text-[#64748B]">No candidate observations for current filter.</p>
            ) : (
              aiObservations.map((det) => (
                <div
                  key={det.id}
                  className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {det.predictedLabel}
                    </span>
                    <Badge tone="indigo">
                      {Math.round(det.confidence * 100)}% conf
                    </Badge>
                  </div>
                  <div className="mt-1 text-[11px] text-[#64748B]">
                    {det.machineCode} · <code className="text-[10px]">{det.modelVersion}</code> ·{" "}
                    {det.videoTimestampSec !== null ? `${det.videoTimestampSec}s` : "Still image"}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-[#475569]">
                      QA Status: <strong className="capitalize">{det.initialVerificationStatus.replace("_", " ")}</strong>
                    </span>
                    <Link href="/quality" className="font-medium text-[#0F766E] hover:underline">
                      Verify →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-1">
          <CardHeader>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Recent Activity</CardTitle>
                <DataStatusPill status="demo" compact />
              </div>
              <CardDescription>Latest production, inspection &amp; maintenance events</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[#E2E8F0] p-0">
            {activities.length === 0 ? (
              <p className="p-4 text-xs text-[#64748B]">No recent events for current filter.</p>
            ) : (
              activities.map((item) => {
                const Icon =
                  item.kind === "alert"
                    ? Bell
                    : item.kind === "quality"
                      ? ShieldCheck
                      : item.kind === "video"
                        ? Video
                        : item.kind === "machine"
                          ? Cpu
                          : item.kind === "production"
                            ? Activity
                            : AlertTriangle;
                return (
                  <div key={item.id} className="flex items-start gap-2.5 px-4 py-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E2A5A]">
                      <Icon className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#0F172A]">{item.title}</div>
                      <div className="text-[11px] text-[#64748B]">{item.detail}</div>
                      <div className="mt-0.5 text-[10px] text-[#94A3B8] tabular-nums">
                        {item.actor} · {formatTimestamp(item.timestamp)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
