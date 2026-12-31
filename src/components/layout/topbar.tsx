"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  HelpCircle,
  LogIn,
  Menu,
  Search,
  ShieldAlert,
  User,
  X,
} from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { DEMO_FACTORIES } from "@/lib/demo/dataset";
import { SIDEBAR_NAV_ITEMS } from "@/lib/navigation";
import { ALL_ROLES, ROLE_DEFINITIONS, hasPermission } from "@/lib/rbac";
import { TEXTILE_PROCESS_CATALOG } from "@/lib/taxonomy";

export function Topbar() {
  const router = useRouter();
  const {
    filters,
    setMobileNavOpen,
    previewRole,
    setPreviewRole,
    searchOpen,
    setSearchOpen,
    supabaseConfigured,
  } = useWorkspace();

  const selectedFactory = DEMO_FACTORIES.find((f) => f.id === filters.factoryId);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const roleMeta = ROLE_DEFINITIONS[previewRole];

  const closeAllPopovers = () => {
    setNotificationsOpen(false);
    setHelpOpen(false);
    setProfileOpen(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchingModules = SIDEBAR_NAV_ITEMS.filter(
    (item) =>
      hasPermission(previewRole, item.requiredPermission) &&
      (!normalizedQuery || item.label.toLowerCase().includes(normalizedQuery)),
  );
  const matchingProcesses = normalizedQuery
    ? TEXTILE_PROCESS_CATALOG.filter(
        (p) =>
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.stageGroup.toLowerCase().includes(normalizedQuery),
      ).slice(0, 6)
    : [];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4">
        {/* Left: Mobile trigger + Org/Factory context */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-md p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex min-w-0 items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#1E2A5A]" aria-hidden="true" />
            <span className="truncate text-xs font-medium text-[#0F172A]">
              {supabaseConfigured ? "Select Organisation" : "Meridian Textile (Demo)"}
            </span>
            <span className="hidden text-[#CBD5E1] sm:inline">/</span>
            <span className="hidden truncate text-xs text-[#64748B] sm:inline">
              {supabaseConfigured
                ? "All Assigned Factories"
                : selectedFactory
                  ? `${selectedFactory.name} (${selectedFactory.code})`
                  : "All 2 Demo Factories"}
            </span>
          </div>
        </div>

        {/* Center/Right: Global Search + Connectivity + Notifications + Help + Profile */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              closeAllPopovers();
              setSearchOpen(true);
            }}
            className="hidden h-8 items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] md:flex"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search modules &amp; processes...</span>
            <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              closeAllPopovers();
              setSearchOpen(true);
            }}
            aria-label="Global search"
            className="rounded-md p-1.5 text-[#475569] hover:bg-[#F1F5F9] md:hidden"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Honest Data Connectivity Indicator */}
          <div className="hidden sm:flex">
            <DataStatusPill
              status={supabaseConfigured ? "delayed" : "demo"}
              labelOverride={supabaseConfigured ? "Supabase Linked" : "Demo · DB Unlinked"}
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setHelpOpen(false);
                setProfileOpen(false);
                setNotificationsOpen((prev) => !prev);
              }}
              aria-label="Notification centre"
              aria-expanded={notificationsOpen}
              className="rounded-md p-1.5 text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>
            {notificationsOpen ? (
              <div className="absolute right-0 mt-2 w-80 rounded-md border border-[#E2E8F0] bg-white p-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-xs font-semibold text-[#0F172A]">Notification Centre</span>
                  <DataStatusPill status="unavailable" compact />
                </div>
                <p className="mt-3 text-xs leading-5 text-[#64748B]">
                  Supabase Realtime notification subscriptions are ready in migration{" "}
                  <code className="rounded bg-[#F1F5F9] px-1">005_storage_and_realtime.sql</code>.
                  No alerts are delivered until a Supabase project is linked.
                </p>
              </div>
            ) : null}
          </div>

          {/* Help / Architecture info */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                setProfileOpen(false);
                setHelpOpen((prev) => !prev);
              }}
              aria-label="Help and platform status"
              aria-expanded={helpOpen}
              className="rounded-md p-1.5 text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>
            {helpOpen ? (
              <div className="absolute right-0 mt-2 w-80 rounded-md border border-[#E2E8F0] bg-white p-3 shadow-lg">
                <div className="text-xs font-semibold text-[#0F172A]">
                  TexNexa Stage 2 Foundation
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-[#64748B]">
                  <li>• Stack: Next.js App Router + Supabase (serverless-first)</li>
                  <li>• Tenant Isolation: PostgreSQL RLS (migrations 001–005)</li>
                  <li>• Video &amp; AI: Offloaded from Edge Functions to async workers</li>
                  <li>• Live Status: No Supabase project connected yet</li>
                </ul>
              </div>
            ) : null}
          </div>

          {/* Profile & Stage 2 Role Preview Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                setHelpOpen(false);
                setProfileOpen((prev) => !prev);
              }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-left transition-colors hover:bg-[#F8FAFC]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded bg-[#1E2A5A] text-white">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-medium text-[#0F172A] sm:inline">
                {roleMeta.shortLabel}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-2 w-72 rounded-md border border-[#E2E8F0] bg-white p-3 shadow-lg">
                <div className="border-b border-[#E2E8F0] pb-2">
                  <div className="text-xs font-semibold text-[#0F172A]">
                    {supabaseConfigured ? "Authenticated User" : "Unauthenticated Foundation View"}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#64748B]">{roleMeta.label}</div>
                </div>

                {!supabaseConfigured ? (
                  <div className="mt-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D97706]">
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>UI Role Visibility Preview</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-4 text-[#64748B]">
                      Inspect sidebar visibility per role. Actual access is enforced by PostgreSQL
                      RLS once Supabase Auth is linked.
                    </p>
                    <select
                      aria-label="Preview role"
                      value={previewRole}
                      onChange={(e) => setPreviewRole(e.target.value as typeof previewRole)}
                      className="mt-2 h-8 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-xs font-medium text-[#0F172A]"
                    >
                      {ALL_ROLES.map((roleId) => (
                        <option key={roleId} value={roleId}>
                          {ROLE_DEFINITIONS[roleId].label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div className="mt-3 border-t border-[#E2E8F0] pt-2">
                  <Link
                    href="/login"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-[#1E2A5A] hover:bg-[#EEF2FF]"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Sign-In Screen</span>
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      {searchOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F172A]/40 p-4 pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-md border border-[#E2E8F0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] px-3 py-2.5">
              <Search className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to module or textile manufacturing process..."
                className="w-full text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Modules
              </div>
              {matchingModules.length > 0 ? (
                matchingModules.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium text-[#0F172A] hover:bg-[#EEF2FF] hover:text-[#1E2A5A]"
                  >
                    <span>{item.label}</span>
                    <span className="text-[11px] text-[#64748B]">{item.href}</span>
                  </button>
                ))
              ) : (
                <p className="px-2.5 py-2 text-xs text-[#64748B]">No matching modules.</p>
              )}

              {matchingProcesses.length > 0 ? (
                <>
                  <div className="mt-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Process Catalogue
                  </div>
                  {matchingProcesses.map((proc) => (
                    <button
                      key={proc.code}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                        router.push("/manufacturing");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs text-[#0F172A] hover:bg-[#F0FDFA]"
                    >
                      <span className="font-medium">{proc.name}</span>
                      <span className="text-[11px] text-[#64748B]">{proc.stageGroup}</span>
                    </button>
                  ))}
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
