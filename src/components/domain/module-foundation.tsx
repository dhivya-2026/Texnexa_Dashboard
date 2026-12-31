import Link from "next/link";
import { Database, Lock, Server, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import type { DataStatus } from "@/types/domain";

export interface ModuleFoundationProps {
  title: string;
  description: string;
  stageTag: string;
  dataStatus?: DataStatus;
  questionsAnswered: readonly string[];
  plannedScreens: readonly string[];
  supabaseTables: readonly string[];
  edgeOrWorkerNote: string;
  emptyTitle: string;
  emptyDescription: string;
  ctaHref?: string;
  ctaLabel?: string;
}

/**
 * Consistent Stage 2 module scaffold ensuring zero dead routes, zero fake metrics,
 * and clear architectural traceability to Supabase schema & RLS.
 */
export function ModuleFoundation({
  title,
  description,
  stageTag,
  dataStatus = "unavailable",
  questionsAnswered,
  plannedScreens,
  supabaseTables,
  edgeOrWorkerNote,
  emptyTitle,
  emptyDescription,
  ctaHref,
  ctaLabel,
}: ModuleFoundationProps) {
  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={description}
        dataStatus={dataStatus}
        stageTag={stageTag}
        actions={
          ctaHref && ctaLabel ? (
            <Link
              href={ctaHref}
              className="inline-flex h-8 items-center rounded-md border border-[#1E2A5A] bg-[#1E2A5A] px-3 text-xs font-medium text-white hover:bg-[#172149]"
            >
              {ctaLabel}
            </Link>
          ) : undefined
        }
      />

      <EmptyState
        icon={<Database className="h-5 w-5" aria-hidden="true" />}
        title={emptyTitle}
        description={emptyDescription}
        meta={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge tone="neutral">
              <Lock className="h-3 w-3" aria-hidden="true" />
              PostgreSQL RLS Enforced
            </Badge>
            <Badge tone="indigo">No Fabricated Data</Badge>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Operational Questions</CardTitle>
              <CardDescription>Decisions this module supports</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[#334155]">
              {questionsAnswered.map((q) => (
                <li key={q} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Planned Module Screens</CardTitle>
              <CardDescription>Scheduled for Stage 3 / Stage 4</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-1.5">
              {plannedScreens.map((screen) => (
                <li key={screen}>
                  <Badge tone="neutral">{screen}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Supabase Backend Contract</CardTitle>
              <CardDescription>Tables, Edge Functions &amp; worker scope</CardDescription>
            </div>
            <Server className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {supabaseTables.map((table) => (
                <code
                  key={table}
                  className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] text-[#1E2A5A]"
                >
                  {table}
                </code>
              ))}
            </div>
            <p className="text-xs leading-5 text-[#64748B]">{edgeOrWorkerNote}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
