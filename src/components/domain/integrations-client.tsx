"use client";

import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { IntegrationStatusBadge } from "@/components/ui/status-badge";
import { DEMO_INTEGRATIONS } from "@/lib/demo/dataset";
import type { DemoIntegrationItem } from "@/lib/demo/types";
import { formatTimestamp } from "@/lib/utils";

export function IntegrationsClient() {
  const { supabaseConfigured } = useWorkspace();

  const columns: DataTableColumn<DemoIntegrationItem>[] = [
    {
      key: "name",
      header: "Integration",
      render: (r) => (
        <div>
          <div className="font-semibold text-[#0F172A]">{r.name}</div>
          <div className="text-[11px] text-[#64748B]">{r.provider}</div>
        </div>
      ),
    },
    { key: "type", header: "Category", render: (r) => <Badge tone="neutral">{r.type}</Badge> },
    { key: "scope", header: "Scope", render: (r) => r.scope },
    {
      key: "status",
      header: "Connection Status",
      render: (r) => (
        <IntegrationStatusBadge
          status={supabaseConfigured && r.id === "int-1" ? "pending_verification" : r.status}
        />
      ),
    },
    { key: "verified", header: "Last Verified", render: (r) => <span className="text-[11px] tabular-nums text-[#64748B]">{formatTimestamp(r.lastVerifiedAt)}</span> },
    { key: "note", header: "Setup Note", render: (r) => <span className="text-[11px] text-[#475569]">{r.note}</span> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Integrations"
        description="Registry for Supabase, ERP, MES, IIoT gateways, cameras, and async media workers. No integration is ever presented as connected until credentials are configured and verified."
        dataStatus="unavailable"
      />
      <DataTable
        data={DEMO_INTEGRATIONS}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={10}
        searchPlaceholder="Search connector name, type, provider..."
        searchFilter={(r, q) =>
          r.name.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          r.provider.toLowerCase().includes(q)
        }
      />
    </div>
  );
}
