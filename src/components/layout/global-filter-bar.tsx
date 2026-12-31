"use client";

import { Filter, RotateCcw } from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Select } from "@/components/ui/select";
import {
  DEMO_FACTORIES,
  DEMO_ORGANISATIONS,
  DEMO_PROCESS_INSTANCES,
} from "@/lib/demo/dataset";
import { getFilteredDepartments, getFilteredMachines } from "@/lib/demo/selectors";
import { TEXTILE_PROCESS_CATALOG } from "@/lib/taxonomy";
import type { GlobalFilterState } from "@/types/domain";

/**
 * Persistent cascading global filter bar shared across all TexNexa modules.
 * Uses clearly-labelled Demo hierarchy when Supabase is not yet connected.
 */
export function GlobalFilterBar() {
  const { filters, setFilter, resetFilters, activeFilterCount, supabaseConfigured } =
    useWorkspace();

  const departments = supabaseConfigured ? [] : getFilteredDepartments(filters);
  const machines = supabaseConfigured ? [] : getFilteredMachines({ ...filters, machineOrLineId: "all" });
  const activeProcessCodes = new Set(DEMO_PROCESS_INSTANCES.map((p) => p.processCode));

  const handleFactoryChange = (factoryId: string) => {
    setFilter("factoryId", factoryId);
    setFilter("departmentId", "all");
    setFilter("machineOrLineId", "all");
  };

  const handleDepartmentChange = (departmentId: string) => {
    setFilter("departmentId", departmentId);
    setFilter("machineOrLineId", "all");
  };

  return (
    <div
      role="region"
      aria-label="Global manufacturing filters"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          <Filter className="h-3.5 w-3.5 text-[#1E2A5A]" aria-hidden="true" />
          <span>Context</span>
        </div>

        <Select
          aria-label="Organisation filter"
          value={filters.organisationId}
          onChange={(e) => setFilter("organisationId", e.target.value)}
        >
          <option value="all">
            {supabaseConfigured ? "Org: All Assigned" : "Org: Meridian Textile (Demo)"}
          </option>
          {!supabaseConfigured
            ? DEMO_ORGANISATIONS.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))
            : null}
        </Select>

        <Select
          aria-label="Factory filter"
          value={filters.factoryId}
          onChange={(e) => handleFactoryChange(e.target.value)}
        >
          <option value="all">Factory: All Units</option>
          {!supabaseConfigured
            ? DEMO_FACTORIES.map((fac) => (
                <option key={fac.id} value={fac.id}>
                  {fac.name} ({fac.code})
                </option>
              ))
            : null}
        </Select>

        <Select
          aria-label="Department filter"
          value={filters.departmentId}
          onChange={(e) => handleDepartmentChange(e.target.value)}
        >
          <option value="all">Dept: All</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Manufacturing process filter"
          value={filters.processCode}
          onChange={(e) => {
            setFilter("processCode", e.target.value);
            setFilter("machineOrLineId", "all");
          }}
        >
          <option value="all">Process: All Active</option>
          {TEXTILE_PROCESS_CATALOG.map((proc) => (
            <option key={proc.code} value={proc.code}>
              {proc.name}
              {!supabaseConfigured && activeProcessCodes.has(proc.code) ? " •" : ""}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Machine or production line filter"
          value={filters.machineOrLineId}
          onChange={(e) => setFilter("machineOrLineId", e.target.value)}
        >
          <option value="all">Machine: All ({machines.length})</option>
          {machines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.assetCode} — {m.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Date range filter"
          value={filters.dateRange}
          onChange={(e) =>
            setFilter("dateRange", e.target.value as GlobalFilterState["dateRange"])
          }
        >
          <option value="24h">Range: Last 24h</option>
          <option value="7d">Range: Last 7d</option>
          <option value="30d">Range: Last 14d (Demo max)</option>
          <option value="90d">Range: Last 14d (Demo max)</option>
        </Select>

        <Select
          aria-label="Shift filter"
          value={filters.shift}
          onChange={(e) => setFilter("shift", e.target.value as GlobalFilterState["shift"])}
        >
          <option value="all">Shift: All</option>
          <option value="shift_a">Shift A</option>
          <option value="shift_b">Shift B</option>
          <option value="shift_c">Shift C</option>
        </Select>

        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset ({activeFilterCount})</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
