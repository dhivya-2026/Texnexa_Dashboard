import {
  DEMO_ACTIVITY_FEED,
  DEMO_AI_DETECTIONS,
  DEMO_ALERTS,
  DEMO_DEPARTMENTS,
  DEMO_MACHINES,
  DEMO_PREDICTIVE_ASSESSMENTS,
  DEMO_PROCESS_INSTANCES,
  DEMO_PRODUCTION_SERIES,
  DEMO_VIDEO_JOBS,
} from "@/lib/demo/dataset";
import type {
  DemoProductionPoint,
} from "@/lib/demo/types";
import type { GlobalFilterState } from "@/types/domain";

function matchesScope(
  item: { factoryId: string; departmentId?: string; processCode?: string },
  filters: GlobalFilterState,
): boolean {
  if (filters.factoryId !== "all" && item.factoryId !== filters.factoryId) return false;
  if (filters.departmentId !== "all" && item.departmentId && item.departmentId !== filters.departmentId) return false;
  if (filters.processCode !== "all" && item.processCode && item.processCode !== filters.processCode) return false;
  return true;
}

export function getFilteredDepartments(filters: GlobalFilterState) {
  return DEMO_DEPARTMENTS.filter((d) =>
    filters.factoryId === "all" ? true : d.factoryId === filters.factoryId,
  );
}

export function getFilteredProcesses(filters: GlobalFilterState) {
  return DEMO_PROCESS_INSTANCES.filter((p) => matchesScope(p, filters));
}

export function getFilteredMachines(filters: GlobalFilterState) {
  return DEMO_MACHINES.filter((m) => {
    if (!matchesScope(m, filters)) return false;
    if (filters.machineOrLineId !== "all" && m.id !== filters.machineOrLineId) return false;
    return true;
  });
}

export function getFilteredProductionSeries(filters: GlobalFilterState): DemoProductionPoint[] {
  const daysLimit =
    filters.dateRange === "24h"
      ? 1
      : filters.dateRange === "7d"
        ? 7
        : 14;
  const allDates = Array.from(new Set(DEMO_PRODUCTION_SERIES.map((r) => r.date))).sort();
  const cutoffDates = new Set(allDates.slice(-daysLimit));

  return DEMO_PRODUCTION_SERIES.filter((row) => {
    if (!cutoffDates.has(row.date)) return false;
    if (!matchesScope(row, filters)) return false;
    if (filters.shift !== "all" && row.shift !== filters.shift) return false;
    return true;
  });
}

export function getFilteredDetections(filters: GlobalFilterState) {
  return DEMO_AI_DETECTIONS.filter((d) => {
    if (!matchesScope(d, filters)) return false;
    if (filters.machineOrLineId !== "all" && d.machineId !== filters.machineOrLineId) return false;
    return true;
  });
}

export function getFilteredVideoJobs(filters: GlobalFilterState) {
  return DEMO_VIDEO_JOBS.filter((j) => {
    if (!matchesScope(j, filters)) return false;
    if (filters.machineOrLineId !== "all" && j.machineId !== filters.machineOrLineId) return false;
    return true;
  });
}

export function getFilteredAlerts(filters: GlobalFilterState) {
  return DEMO_ALERTS.filter((a) => {
    if (!matchesScope(a, filters)) return false;
    if (filters.machineOrLineId !== "all" && a.machineId !== filters.machineOrLineId) return false;
    return true;
  });
}

export function getFilteredPredictive(filters: GlobalFilterState) {
  return DEMO_PREDICTIVE_ASSESSMENTS.filter((p) => {
    if (!matchesScope(p, filters)) return false;
    if (filters.machineOrLineId !== "all" && p.machineId !== filters.machineOrLineId) return false;
    return true;
  });
}

export function getFilteredActivity(filters: GlobalFilterState) {
  return DEMO_ACTIVITY_FEED.filter((act) => matchesScope(act, filters));
}

export interface ControlTowerSummary {
  totalPlannedUnits: number;
  totalActualUnits: number;
  avgEfficiencyPct: number | null;
  qualityPassPct: number | null;
  defectRatePct: number | null;
  machineAvailabilityPct: number | null;
  totalDowntimeMinutes: number;
  runningMachines: number;
  totalMachines: number;
  openAlertsCount: number;
  criticalAlertsCount: number;
  pendingVerificationsCount: number;
  dailyTrend: {
    label: string;
    date: string;
    planned: number;
    actual: number;
    efficiencyPct: number;
    defectRatePct: number;
    downtimeMinutes: number;
    eventNote?: string;
  }[];
  shiftComparison: {
    shift: string;
    planned: number;
    actual: number;
    efficiencyPct: number;
    defectRatePct: number;
  }[];
}

export function computeControlTowerSummary(filters: GlobalFilterState): ControlTowerSummary {
  const rows = getFilteredProductionSeries(filters);
  const machines = getFilteredMachines(filters);
  const alerts = getFilteredAlerts(filters);
  const detections = getFilteredDetections(filters);

  let totalPlannedUnits = 0;
  let totalActualUnits = 0;
  let effSum = 0;
  let totalInspected = 0;
  let totalDefects = 0;
  let totalDowntimeMinutes = 0;

  const byDate = new Map<
    string,
    { label: string; planned: number; actual: number; effSum: number; count: number; defects: number; inspected: number; downtime: number; eventNote?: string }
  >();

  const byShift = new Map<
    string,
    { planned: number; actual: number; effSum: number; count: number; defects: number; inspected: number }
  >();

  for (const r of rows) {
    totalPlannedUnits += r.plannedUnits;
    totalActualUnits += r.actualUnits;
    effSum += r.efficiencyPct;
    totalInspected += r.inspectedCount;
    totalDefects += r.defectsCount;
    totalDowntimeMinutes += r.downtimeMinutes;

    const existingDate = byDate.get(r.date) ?? {
      label: r.label,
      planned: 0,
      actual: 0,
      effSum: 0,
      count: 0,
      defects: 0,
      inspected: 0,
      downtime: 0,
    };
    existingDate.planned += r.plannedUnits;
    existingDate.actual += r.actualUnits;
    existingDate.effSum += r.efficiencyPct;
    existingDate.count += 1;
    existingDate.defects += r.defectsCount;
    existingDate.inspected += r.inspectedCount;
    existingDate.downtime += r.downtimeMinutes;
    if (r.eventNote) existingDate.eventNote = r.eventNote;
    byDate.set(r.date, existingDate);

    const existingShift = byShift.get(r.shift) ?? {
      planned: 0,
      actual: 0,
      effSum: 0,
      count: 0,
      defects: 0,
      inspected: 0,
    };
    existingShift.planned += r.plannedUnits;
    existingShift.actual += r.actualUnits;
    existingShift.effSum += r.efficiencyPct;
    existingShift.count += 1;
    existingShift.defects += r.defectsCount;
    existingShift.inspected += r.inspectedCount;
    byShift.set(r.shift, existingShift);
  }

  const dailyTrend = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, d]) => ({
      date,
      label: d.label,
      planned: d.planned,
      actual: d.actual,
      efficiencyPct: Number((d.effSum / Math.max(1, d.count)).toFixed(1)),
      defectRatePct: Number(((d.defects / Math.max(1, d.inspected)) * 100).toFixed(2)),
      downtimeMinutes: d.downtime,
      eventNote: d.eventNote,
    }));

  const shiftLabelMap: Record<string, string> = {
    shift_a: "Shift A",
    shift_b: "Shift B",
    shift_c: "Shift C",
  };
  const shiftComparison = ["shift_a", "shift_b", "shift_c"]
    .filter((s) => byShift.has(s))
    .map((shift) => {
      const d = byShift.get(shift)!;
      return {
        shift: shiftLabelMap[shift] ?? shift,
        planned: d.planned,
        actual: d.actual,
        efficiencyPct: Number((d.effSum / Math.max(1, d.count)).toFixed(1)),
        defectRatePct: Number(((d.defects / Math.max(1, d.inspected)) * 100).toFixed(2)),
      };
    });

  const avgEfficiencyPct = rows.length > 0 ? Number((effSum / rows.length).toFixed(1)) : null;
  const defectRatePct = totalInspected > 0 ? Number(((totalDefects / totalInspected) * 100).toFixed(2)) : null;
  const qualityPassPct = defectRatePct !== null ? Number((100 - defectRatePct).toFixed(2)) : null;

  const machineAvailabilityPct =
    machines.length > 0
      ? Number((machines.reduce((acc, m) => acc + m.availabilityPct, 0) / machines.length).toFixed(1))
      : null;

  const openAlerts = alerts.filter((a) => a.status !== "closed" && a.status !== "resolved");

  return {
    totalPlannedUnits,
    totalActualUnits,
    avgEfficiencyPct,
    qualityPassPct,
    defectRatePct,
    machineAvailabilityPct,
    totalDowntimeMinutes,
    runningMachines: machines.filter((m) => m.status === "running").length,
    totalMachines: machines.length,
    openAlertsCount: openAlerts.length,
    criticalAlertsCount: openAlerts.filter((a) => a.severity === "critical" || a.severity === "high").length,
    pendingVerificationsCount: detections.filter(
      (d) => d.initialVerificationStatus === "pending" || d.initialVerificationStatus === "needs_review",
    ).length,
    dailyTrend,
    shiftComparison,
  };
}

/** Browser CSV export helper for charts and tables. */
export function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: readonly (readonly (string | number | null | undefined)[])[],
): void {
  const escapeCell = (value: string | number | null | undefined) => {
    const str = value === null || value === undefined ? "" : String(value);
    if (/[",\n]/.test(str)) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
