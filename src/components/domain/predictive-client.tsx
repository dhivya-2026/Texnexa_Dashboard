"use client";

import { useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ChartCard } from "@/components/viz/chart-card";
import { ScatterChart } from "@/components/viz/scatter-chart";
import { getFilteredMachines, getFilteredPredictive } from "@/lib/demo/selectors";
import { formatTimestamp } from "@/lib/utils";

export function PredictiveClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const assessments = useMemo(() => getFilteredPredictive(filters), [filters]);
  const machines = useMemo(() => getFilteredMachines(filters), [filters]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Predictive Intelligence"
        description="Anomaly detection, risk prioritisation, and maintenance assessments. Every record states model version, supporting evidence, reliability, and explicit limitations."
        dataStatus={supabaseConfigured ? "unavailable" : "demo"}
        stageTag="Model-Gated"
      />

      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <div className="flex items-start gap-2.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
        <div>
          <strong>Governance Gate:</strong> Production RUL and failure predictions remain disabled
          until validated against site-specific failure histories. Assessments below are strictly{" "}
          <strong>Demo / Unvalidated</strong> illustrative structures.
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Asset Condition Scatter (Temp vs Vibration)"
          subtitle="Which machines fall outside typical operating envelopes?"
          dataStatus="demo"
          footerNote="Flagged assets correspond to vibration > 4.0 mm/s or Fault/Offline status (Demo thresholds)."
        >
          <ScatterChart
            points={machines.map((m) => ({
              name: `${m.assetCode} — ${m.name}`,
              x: m.temperatureC,
              y: m.vibrationMmS,
              flagged: m.vibrationMmS > 4 || m.status === "fault",
            }))}
            xLabel="Temperature (°C)"
            yLabel="RMS Vibration (mm/s)"
            height={280}
          />
        </ChartCard>

        <div className="space-y-3">
          {assessments.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{item.machineCode} — {item.condition}</CardTitle>
                    <DataStatusPill status="demo" compact />
                  </div>
                  <CardDescription>
                    Model: <code>{item.modelVersion}</code> · {formatTimestamp(item.assessedAt)}
                  </CardDescription>
                </div>
                <Badge tone={item.riskScore >= 0.75 ? "critical" : "warning"}>
                  Risk {Math.round(item.riskScore * 100)}%
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <ProgressBar
                  value={item.riskScore * 100}
                  tone={item.riskScore >= 0.75 ? "critical" : "warning"}
                />
                <div className="grid gap-2 sm:grid-cols-2 text-[11px]">
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <div className="text-[#64748B]">Confidence</div>
                    <div className="font-semibold text-[#0F172A] tabular-nums">{Math.round(item.confidence * 100)}% (Unvalidated)</div>
                  </div>
                  <div className="rounded bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                    <div className="text-[#64748B]">Estimated RUL</div>
                    <div className="font-semibold text-[#0F172A] tabular-nums">
                      {item.estimatedRulHours !== null ? `~${item.estimatedRulHours} hrs (Demo)` : "Omitted (Insufficient data)"}
                    </div>
                  </div>
                </div>
                <p className="text-[#334155]"><strong>Evidence:</strong> {item.evidence}</p>
                <p className="text-[#92400E] rounded bg-[#FFFBEB] border border-[#FDE68A] px-2 py-1 text-[11px]">
                  <strong>Limitations:</strong> {item.limitations}
                </p>
                <p className="text-[#0F766E]"><strong>Recommended Investigation:</strong> {item.recommendedInvestigation}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
