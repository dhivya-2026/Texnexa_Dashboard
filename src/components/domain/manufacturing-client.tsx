"use client";

import { useMemo, useState } from "react";
import { Building2, ChevronRight, Layers } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { BarComparisonChart } from "@/components/viz/bar-comparison-chart";
import { ChartCard } from "@/components/viz/chart-card";
import { TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";
import { DEMO_DEPARTMENTS, DEMO_FACTORIES } from "@/lib/demo/dataset";
import { getFilteredMachines, getFilteredProcesses } from "@/lib/demo/selectors";
import { TEXTILE_PROCESS_CATALOG, type ProcessCatalogItem } from "@/lib/taxonomy";

export function ManufacturingClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"hierarchy" | "taxonomy">("hierarchy");

  const processes = useMemo(() => getFilteredProcesses(filters), [filters]);
  const machines = useMemo(() => getFilteredMachines(filters), [filters]);

  const factories = useMemo(
    () =>
      filters.factoryId === "all"
        ? DEMO_FACTORIES
        : DEMO_FACTORIES.filter((f) => f.id === filters.factoryId),
    [filters.factoryId],
  );

  const catalogColumns: DataTableColumn<ProcessCatalogItem>[] = [
    { key: "order", header: "#", sortable: true, sortValue: (r) => r.order, render: (r) => <span className="tabular-nums text-[#64748B]">{r.order}</span> },
    { key: "name", header: "Process Domain", sortable: true, sortValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
    { key: "stage", header: "Stage Group", sortable: true, sortValue: (r) => r.stageGroup, render: (r) => <Badge tone="neutral">{r.stageGroup}</Badge> },
    { key: "unit", header: "Native Unit", render: (r) => <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px]">{r.primaryUnit}</code> },
    {
      key: "metrics",
      header: "Default Process KPIs",
      render: (r) => <span className="text-[11px] text-[#475569]">{r.keyMetrics.join(" · ")}</span>,
    },
    {
      key: "enabled",
      header: "Demo Status",
      render: (r) => {
        const active = processes.some((p) => p.processCode === r.code);
        return active ? <Badge tone="teal">Active (Demo)</Badge> : <Badge tone="neutral">Catalogue</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Manufacturing Intelligence"
        description="Configurable plant hierarchy: Organisation → Factory → Department → Process → Machine / Production Line. Factories enable only the domains relevant to their operations."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <Tabs
        tabs={[
          { id: "hierarchy", label: "Factory Hierarchy", count: factories.length },
          { id: "taxonomy", label: "18-Domain Process Catalogue", count: TEXTILE_PROCESS_CATALOG.length },
        ]}
        activeId={tab}
        onChange={setTab}
      />

      {tab === "hierarchy" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {factories.map((factory) => {
              const depts = DEMO_DEPARTMENTS.filter(
                (d) =>
                  d.factoryId === factory.id &&
                  (filters.departmentId === "all" || d.id === filters.departmentId),
              );
              return (
                <Card key={factory.id}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[#1E2A5A]" aria-hidden="true" />
                      <div>
                        <CardTitle>{factory.name}</CardTitle>
                        <CardDescription>
                          Code: {factory.code} · {factory.city} · {factory.timezone}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge tone="indigo">Demo Factory</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {depts.map((dept) => {
                      const deptProcs = processes.filter((p) => p.departmentId === dept.id);
                      if (deptProcs.length === 0) return null;
                      return (
                        <div key={dept.id} className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                            <Layers className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                            <span>{dept.name}</span>
                            <span className="text-[11px] font-normal text-[#64748B]">({dept.code})</span>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {deptProcs.map((proc) => {
                              const procMachines = machines.filter((m) => m.processId === proc.id);
                              return (
                                <div key={proc.id} className="rounded border border-[#E2E8F0] bg-white p-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-[#1E2A5A]">{proc.name}</span>
                                    <span className="text-[11px] font-semibold text-[#0F766E] tabular-nums">
                                      {proc.actualEfficiencyPct}%
                                    </span>
                                  </div>
                                  <div className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                                    <span className="tabular-nums">
                                      {proc.actualOutput.toLocaleString("en-US")} / {proc.plannedOutput.toLocaleString("en-US")} {proc.unit}
                                    </span>
                                  </div>
                                  <div className="mt-1.5 flex flex-wrap gap-1">
                                    {procMachines.map((m) => (
                                      <span
                                        key={m.id}
                                        className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#334155]"
                                      >
                                        {m.assetCode}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <ChartCard
            title="Defect Rate by Process"
            subtitle="Which active stages need quality attention?"
            dataStatus="demo"
          >
            <BarComparisonChart
              labels={processes.map((p) => p.name)}
              series={[
                { name: "Defect %", data: processes.map((p) => p.defectRatePct), color: TEXNEXA_CHART_COLORS.critical },
                { name: "Rework %", data: processes.map((p) => p.reworkPct), color: TEXNEXA_CHART_COLORS.warning },
              ]}
              horizontal
              unit="%"
              height={Math.max(280, processes.length * 36)}
            />
          </ChartCard>
        </div>
      ) : (
        <DataTable
          data={TEXTILE_PROCESS_CATALOG}
          columns={catalogColumns}
          rowKey={(r) => r.code}
          pageSize={18}
          searchPlaceholder="Search textile process or KPI..."
          searchFilter={(r, q) =>
            r.name.toLowerCase().includes(q) ||
            r.stageGroup.toLowerCase().includes(q) ||
            r.keyMetrics.some((m) => m.toLowerCase().includes(q))
          }
        />
      )}
    </div>
  );
}
