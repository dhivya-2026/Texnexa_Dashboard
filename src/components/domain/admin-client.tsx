"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DEMO_AUDIT_LOGS, DEMO_FACTORIES, DEMO_USERS } from "@/lib/demo/dataset";
import type { DemoAuditLogItem, DemoUserItem } from "@/lib/demo/types";
import { ALL_ROLES, ROLE_DEFINITIONS, hasPermission, type Permission } from "@/lib/rbac";
import { formatTimestamp } from "@/lib/utils";

const MATRIX_PERMISSIONS: readonly Permission[] = [
  "overview:read",
  "manufacturing:read",
  "quality:read",
  "quality:verify",
  "video:upload",
  "production:read",
  "machines:read",
  "machines:maintain",
  "predictive:read",
  "alerts:manage",
  "analytics:read",
  "data_ai:manage",
  "integrations:manage",
  "admin:manage",
];

export function AdminClient() {
  const { supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"users" | "rbac" | "factories" | "audit">("rbac");

  const userCols: DataTableColumn<DemoUserItem>[] = [
    { key: "name", header: "User", render: (r) => <div><div className="font-semibold text-[#0F172A]">{r.fullName}</div><div className="text-[11px] text-[#64748B]">{r.email}</div></div> },
    { key: "role", header: "Role", render: (r) => <Badge tone="indigo">{ROLE_DEFINITIONS[r.role].shortLabel}</Badge> },
    { key: "scope", header: "Tenant Scope", render: (r) => r.scope },
    { key: "status", header: "Status", render: (r) => <Badge tone={r.status === "active" ? "success" : "warning"}>{r.status}</Badge> },
    { key: "last", header: "Last Active", render: (r) => <span className="text-[11px] tabular-nums">{formatTimestamp(r.lastActiveAt)}</span> },
  ];

  const auditCols: DataTableColumn<DemoAuditLogItem>[] = [
    { key: "time", header: "Timestamp", render: (r) => <span className="text-[11px] tabular-nums">{formatTimestamp(r.occurredAt)}</span> },
    { key: "actor", header: "Actor", render: (r) => <div><div className="font-medium">{r.actor}</div><div className="text-[10px] text-[#64748B]">{ROLE_DEFINITIONS[r.role].shortLabel}</div></div> },
    { key: "action", header: "Action", render: (r) => <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] text-[#1E2A5A]">{r.action}</code> },
    { key: "entity", header: "Entity", render: (r) => <code className="text-[11px]">{r.entity}</code> },
    { key: "summary", header: "Summary", render: (r) => <span className="text-[11px] text-[#475569]">{r.summary}</span> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Administration"
        description="Multi-organisation & multi-factory setup, 7-role RBAC permission matrix (mirrored in PostgreSQL RLS), user scopes, and append-only audit logs."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <Tabs
        tabs={[
          { id: "rbac", label: "Role Permission Matrix", count: ALL_ROLES.length },
          { id: "users", label: "Users & Scope (Demo)", count: DEMO_USERS.length },
          { id: "factories", label: "Factories", count: DEMO_FACTORIES.length },
          { id: "audit", label: "Audit Logs (Append-Only)", count: DEMO_AUDIT_LOGS.length },
        ]}
        activeId={tab}
        onChange={setTab}
      />

      {tab === "rbac" ? (
        <div className="overflow-x-auto rounded-md border border-[#E2E8F0] bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr className="border-b border-[#E2E8F0]">
                <th className="px-3.5 py-2.5">Permission</th>
                {ALL_ROLES.map((r) => (
                  <th key={r} className="px-2.5 py-2.5 text-center whitespace-nowrap">
                    {ROLE_DEFINITIONS[r].shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {MATRIX_PERMISSIONS.map((perm) => (
                <tr key={perm} className="hover:bg-[#F8FAFC]">
                  <td className="px-3.5 py-2 font-mono text-[11px] font-medium text-[#1E2A5A]">{perm}</td>
                  {ALL_ROLES.map((role) => (
                    <td key={role} className="px-2.5 py-2 text-center">
                      {hasPermission(role, perm) ? (
                        <Check className="mx-auto h-3.5 w-3.5 text-[#16A34A]" aria-label="Allowed" />
                      ) : (
                        <Minus className="mx-auto h-3.5 w-3.5 text-[#CBD5E1]" aria-label="Denied" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "users" ? (
        <DataTable data={DEMO_USERS} columns={userCols} rowKey={(r) => r.id} />
      ) : tab === "factories" ? (
        <DataTable
          data={DEMO_FACTORIES}
          rowKey={(r) => r.id}
          columns={[
            { key: "code", header: "Code", render: (r) => <code className="font-semibold text-[#1E2A5A]">{r.code}</code> },
            { key: "name", header: "Factory Name", render: (r) => <span className="font-medium">{r.name}</span> },
            { key: "city", header: "City", render: (r) => r.city },
            { key: "tz", header: "Timezone", render: (r) => r.timezone },
            { key: "status", header: "Provenance", render: () => <Badge tone="indigo">Demo</Badge> },
          ]}
        />
      ) : (
        <DataTable data={DEMO_AUDIT_LOGS} columns={auditCols} rowKey={(r) => r.id} />
      )}
    </div>
  );
}
