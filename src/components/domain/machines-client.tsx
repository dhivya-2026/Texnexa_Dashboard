"use client";

import { useMemo, useState } from "react";
import { Wrench } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { MachineStatusBadge } from "@/components/ui/status-badge";
import { ChartCard } from "@/components/viz/chart-card";
import { TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";
import { TimeSeriesChart } from "@/components/viz/time-series-chart";
import { getFilteredMachines } from "@/lib/demo/selectors";
import type { DemoMachine } from "@/lib/demo/types";
import { formatTimestamp } from "@/lib/utils";

export function MachinesClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const machines = useMemo(() => getFilteredMachines(filters), [filters]);
  const [selectedId, setSelectedId] = useState<string | null>("m-lm-02");

  const selected = machines.find((m) => m.id === selectedId) ?? machines[0] ?? null;

  const columns: DataTableColumn<DemoMachine>[] = [
    {
      key: "code",
      header: "Asset",
      sortable: true,
      sortValue: (r) => r.assetCode,
      render: (r) => (
        <div>
          <div className="font-semibold text-[#1E2A5A]">{r.assetCode}</div>
          <div className="text-[11px] text-[#64748B]">{r.name}</div>
        </div>
      ),
    },
    { key: "status", header: "Status", render: (r) => <MachineStatusBadge status={r.status} /> },
    { key: "process", header: "Process", render: (r) => <Badge tone="neutral">{r.processCode.replaceAll("_", " ")}</Badge> },
    { key: "avail", header: "Avail %", align: "right", sortable: true, sortValue: (r) => r.availabilityPct, render: (r) => <span className="font-semibold">{r.availabilityPct}%</span> },
    { key: "temp", header: "Temp", align: "right", sortable: true, sortValue: (r) => r.temperatureC, render: (r) => `${r.temperatureC}°C` },
    { key: "vib", header: "Vibration", align: "right", sortable: true, sortValue: (r) => r.vibrationMmS, render: (r) => <span className={r.vibrationMmS > 4 ? "font-semibold text-[#DC2626]" : ""}>{r.vibrationMmS} mm/s</span> },
    { key: "downtime", header: "Downtime (7d)", align: "right", sortable: true, sortValue: (r) => r.downtimeMinutes7d, render: (r) => `${r.downtimeMinutes7d} min` },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Machine Intelligence"
        description="Asset registry, operating status, sensor time-series, downtime history, and maintenance records."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable
            data={machines}
            columns={columns}
            rowKey={(r) => r.id}
            selectedRowKey={selected?.id ?? null}
            onRowClick={(r) => setSelectedId(r.id)}
            pageSize={10}
            searchPlaceholder="Search machine code, name, process..."
            searchFilter={(r, q) =>
              r.assetCode.toLowerCase().includes(q) ||
              r.name.toLowerCase().includes(q) ||
              r.processCode.toLowerCase().includes(q)
            }
          />
        </div>

        <div className="space-y-4">
          {selected ? (
            <>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>{selected.assetCode} · {selected.name}</CardTitle>
                    <CardDescription>{selected.manufacturer} {selected.model}</CardDescription>
                  </div>
                  <MachineStatusBadge status={selected.status} />
                </CardHeader>
                <CardContent className="space-y-3">
                  <dl className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                      <dt className="text-[#64748B]">Temperature</dt>
                      <dd className="text-sm font-bold text-[#0F172A] tabular-nums">{selected.temperatureC}°C</dd>
                    </div>
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                      <dt className="text-[#64748B]">RMS Vibration</dt>
                      <dd className={`text-sm font-bold tabular-nums ${selected.vibrationMmS > 4 ? "text-[#DC2626]" : "text-[#0F172A]"}`}>
                        {selected.vibrationMmS} mm/s
                      </dd>
                    </div>
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                      <dt className="text-[#64748B]">Speed</dt>
                      <dd className="text-sm font-bold text-[#0F172A] tabular-nums">{selected.speedValue} {selected.speedUnit}</dd>
                    </div>
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                      <dt className="text-[#64748B]">Last Heartbeat</dt>
                      <dd className="text-[11px] font-medium text-[#0F172A] tabular-nums">{formatTimestamp(selected.lastHeartbeatAt)}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <ChartCard
                title="Sensor Time-Series (Temp & Vibration)"
                subtitle="Latest 8 shift snapshots for selected asset"
                dataStatus="demo"
              >
                <TimeSeriesChart
                  labels={selected.sensorTrend.map((t) => t.label)}
                  series={[
                    { name: "Temp (°C)", data: selected.sensorTrend.map((t) => t.temperatureC), color: TEXNEXA_CHART_COLORS.warning, yAxisIndex: 0 },
                    { name: "Vibration (mm/s)", data: selected.sensorTrend.map((t) => t.vibrationMmS), color: TEXNEXA_CHART_COLORS.indigo, yAxisIndex: 1 },
                  ]}
                  yAxisUnit="°C"
                  secondaryAxisUnit="mm/s"
                  height={210}
                />
              </ChartCard>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 text-[#1E2A5A]" aria-hidden="true" />
                    <CardTitle>Maintenance History</CardTitle>
                  </div>
                  <DataStatusPill status="demo" compact />
                </CardHeader>
                <CardContent className="space-y-2">
                  {selected.maintenanceLogs.length === 0 ? (
                    <p className="text-xs text-[#64748B]">No recent maintenance entries logged.</p>
                  ) : (
                    selected.maintenanceLogs.map((log) => (
                      <div key={log.id} className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <Badge tone={log.type === "corrective" ? "warning" : "teal"}>{log.type}</Badge>
                          <span className="text-[10px] text-[#64748B] tabular-nums">{log.date} · {log.downtimeMinutes} min</span>
                        </div>
                        <p className="mt-1 font-medium text-[#0F172A]">{log.summary}</p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">Technician: {log.technician}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
