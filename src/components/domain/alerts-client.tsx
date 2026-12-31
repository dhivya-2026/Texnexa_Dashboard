"use client";

import { useMemo, useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { AlertStatusBadge, SeverityBadge } from "@/components/ui/status-badge";
import { getFilteredAlerts } from "@/lib/demo/selectors";
import { formatTimestamp } from "@/lib/utils";
import type { AlertStatus } from "@/types/domain";

const LIFECYCLE: readonly AlertStatus[] = [
  "detected",
  "reviewed",
  "assigned",
  "investigating",
  "resolved",
  "closed",
];

export function AlertsClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const baseAlerts = useMemo(() => getFilteredAlerts(filters), [filters]);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [statusOverrides, setStatusOverrides] = useState<Record<string, AlertStatus>>({});
  const [extraComments, setExtraComments] = useState<
    Record<string, { id: string; author: string; body: string; at: string }[]>
  >({});
  const [selectedId, setSelectedId] = useState<string | null>("al-001");
  const [commentText, setCommentText] = useState("");

  const enriched = useMemo(
    () =>
      baseAlerts
        .map((a) => ({
          ...a,
          status: statusOverrides[a.id] ?? a.status,
          comments: [...a.comments, ...(extraComments[a.id] ?? [])],
        }))
        .filter((a) => statusFilter === "all" || a.status === statusFilter),
    [baseAlerts, statusOverrides, extraComments, statusFilter],
  );

  type EnrichedAlert = (typeof enriched)[number];
  const selected = enriched.find((a) => a.id === selectedId) ?? enriched[0] ?? null;

  const columns: DataTableColumn<EnrichedAlert>[] = [
    {
      key: "code",
      header: "Alert ID",
      sortable: true,
      sortValue: (r) => r.alertCode,
      render: (r) => <span className="font-mono text-[11px] font-semibold text-[#1E2A5A]">{r.alertCode}</span>,
    },
    {
      key: "title",
      header: "Observation",
      render: (r) => (
        <div>
          <div className="font-medium text-[#0F172A]">{r.title}</div>
          <div className="text-[10px] text-[#64748B]">
            {r.category.toUpperCase()} · {r.machineCode ?? "Process-level"} · {r.sourceSystem}
          </div>
        </div>
      ),
    },
    { key: "severity", header: "Severity", render: (r) => <SeverityBadge severity={r.severity} /> },
    { key: "status", header: "Status", render: (r) => <AlertStatusBadge status={r.status} /> },
    { key: "owner", header: "Owner", render: (r) => r.owner ?? <span className="text-[#94A3B8]">Unassigned</span> },
    { key: "time", header: "Detected", sortable: true, sortValue: (r) => r.detectedAt, render: (r) => <span className="text-[11px] tabular-nums text-[#64748B]">{formatTimestamp(r.detectedAt)}</span> },
  ];

  const handleAddComment = () => {
    if (!selected || !commentText.trim()) return;
    setExtraComments((prev) => ({
      ...prev,
      [selected.id]: [
        ...(prev[selected.id] ?? []),
        {
          id: `lc-${Date.now()}`,
          author: "Session Reviewer (Demo)",
          body: commentText.trim(),
          at: new Date().toISOString(),
        },
      ],
    }));
    setCommentText("");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alerts & Investigations"
        description="Unified lifecycle tracking from detection through corrective action closure: Detected → Reviewed → Assigned → Investigating → Resolved → Closed."
        dataStatus={supabaseConfigured ? "live" : "demo"}
      />
      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable
            data={enriched}
            columns={columns}
            rowKey={(r) => r.id}
            selectedRowKey={selected?.id ?? null}
            onRowClick={(r) => setSelectedId(r.id)}
            searchPlaceholder="Search alert ID, machine, description..."
            searchFilter={(r, q) =>
              r.alertCode.toLowerCase().includes(q) ||
              r.title.toLowerCase().includes(q) ||
              (r.machineCode ?? "").toLowerCase().includes(q)
            }
            headerActions={
              <Select
                aria-label="Filter alerts by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Status: All</option>
                {LIFECYCLE.map((s) => (
                  <option key={s} value={s}>{s.toUpperCase()}</option>
                ))}
              </Select>
            }
          />
        </div>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>{selected?.alertCode ?? "Investigation Details"}</CardTitle>
              <CardDescription>{selected?.sourceSystem ?? "Select an alert"}</CardDescription>
            </div>
            {selected ? <SeverityBadge severity={selected.severity} /> : null}
          </CardHeader>
          <CardContent>
            {selected ? (
              <div className="space-y-4 text-xs">
                <div>
                  <h3 className="font-semibold text-[#0F172A]">{selected.title}</h3>
                  <p className="mt-1 leading-5 text-[#475569]">{selected.description}</p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="alert-status-select" className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Lifecycle Transition (Local Session)
                  </label>
                  <Select
                    id="alert-status-select"
                    className="w-full"
                    value={selected.status}
                    onChange={(e) =>
                      setStatusOverrides((prev) => ({
                        ...prev,
                        [selected.id]: e.target.value as AlertStatus,
                      }))
                    }
                  >
                    {LIFECYCLE.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-[11px] space-y-1">
                  <div><strong>Evidence Reference:</strong> <code>{selected.evidenceRef}</code></div>
                  <div><strong>Assigned Owner:</strong> {selected.owner ?? "Unassigned"}</div>
                  <div><strong>Corrective Action:</strong> {selected.correctiveAction}</div>
                </div>

                <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Investigation History
                    </span>
                    <Badge tone="neutral">{selected.comments.length}</Badge>
                  </div>
                  <div className="max-h-40 space-y-2 overflow-y-auto">
                    {selected.comments.length === 0 ? (
                      <p className="text-[11px] text-[#64748B]">No comments posted yet.</p>
                    ) : (
                      selected.comments.map((c) => (
                        <div key={c.id} className="rounded border border-[#E2E8F0] bg-white p-2 text-[11px]">
                          <div className="flex justify-between text-[10px] text-[#64748B]">
                            <span className="font-semibold text-[#0F172A]">{c.author}</span>
                            <span className="tabular-nums">{formatTimestamp(c.at)}</span>
                          </div>
                          <p className="mt-1 text-[#334155]">{c.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add investigation note..."
                      className="h-8 flex-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs focus:border-[#1E2A5A] focus:bg-white focus:outline-none"
                    />
                    <Button size="sm" variant="primary" onClick={handleAddComment}>
                      <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">Select an alert from the list to inspect evidence.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
