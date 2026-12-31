"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Factory,
  LayoutDashboard,
  Plug,
  Settings,
  ShieldCheck,
  TrendingUp,
  Video,
  X,
} from "lucide-react";
import { TexNexaLogo } from "@/components/layout/texnexa-logo";
import { useWorkspace } from "@/components/layout/workspace-context";
import { SIDEBAR_NAV_ITEMS, type NavIconKey, type NavItem } from "@/lib/navigation";
import { hasPermission } from "@/lib/rbac";
import { cn } from "@/lib/utils";

function renderNavIcon(icon: NavIconKey) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "overview":
      return <LayoutDashboard className={iconClass} aria-hidden="true" />;
    case "manufacturing":
      return <Factory className={iconClass} aria-hidden="true" />;
    case "quality":
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case "video":
      return <Video className={iconClass} aria-hidden="true" />;
    case "production":
      return <Activity className={iconClass} aria-hidden="true" />;
    case "machines":
      return <Cpu className={iconClass} aria-hidden="true" />;
    case "predictive":
      return <TrendingUp className={iconClass} aria-hidden="true" />;
    case "alerts":
      return <Bell className={iconClass} aria-hidden="true" />;
    case "analytics":
      return <BarChart3 className={iconClass} aria-hidden="true" />;
    case "data-ai":
      return <Database className={iconClass} aria-hidden="true" />;
    case "integrations":
      return <Plug className={iconClass} aria-hidden="true" />;
    case "admin":
      return <Settings className={iconClass} aria-hidden="true" />;
  }
}

const SECTION_LABELS: Record<NavItem["section"], string> = {
  operations: "Operations",
  intelligence: "Intelligence",
  governance: "Platform & Admin",
};

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { previewRole } = useWorkspace();

  const visibleItems = SIDEBAR_NAV_ITEMS.filter((item) =>
    hasPermission(previewRole, item.requiredPermission),
  );

  const sections: NavItem["section"][] = ["operations", "intelligence", "governance"];

  return (
    <nav aria-label="Primary" className="flex-1 overflow-y-auto px-2 py-3">
      {sections.map((section) => {
        const items = visibleItems.filter((item) => item.section === section);
        if (items.length === 0) return null;

        return (
          <div key={section} className="mb-4 last:mb-0">
            {!collapsed ? (
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                {SECTION_LABELS[section]}
              </div>
            ) : (
              <div className="mx-2 mb-2 border-t border-[#E2E8F0]" aria-hidden="true" />
            )}

            <ul className="space-y-0.5">
              {items.map((item) => {
                const isExactOrParent =
                  pathname === item.href ||
                  (item.href !== "/overview" && pathname.startsWith(`${item.href}/`));
                const isDirectActive = pathname === item.href;

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                        collapsed && "justify-center px-2",
                        isExactOrParent
                          ? "bg-[#EEF2FF] text-[#1E2A5A]"
                          : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]",
                      )}
                      aria-current={isDirectActive ? "page" : undefined}
                    >
                      <span
                        className={cn(
                          isExactOrParent
                            ? "text-[#1E2A5A]"
                            : "text-[#64748B] group-hover:text-[#0F172A]",
                        )}
                      >
                        {renderNavIcon(item.icon)}
                      </span>
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>

                    {!collapsed && item.children ? (
                      <ul className="mt-0.5 space-y-0.5 pl-6">
                        {item.children
                          .filter((child) => hasPermission(previewRole, child.requiredPermission))
                          .map((child) => {
                            const childActive =
                              pathname === child.href || pathname.startsWith(`${child.href}/`);
                            return (
                              <li key={child.id}>
                                <Link
                                  href={child.href}
                                  onClick={onNavigate}
                                  className={cn(
                                    "flex items-center gap-2 rounded-md border-l-2 px-2.5 py-1.5 text-xs font-medium transition-colors",
                                    childActive
                                      ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                                      : "border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]",
                                  )}
                                  aria-current={childActive ? "page" : undefined}
                                >
                                  <Video className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{child.label}</span>
                                </Link>
                              </li>
                            );
                          })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const {
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
  } = useWorkspace();

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-[width] duration-200 lg:flex",
          sidebarCollapsed ? "w-16" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center border-b border-[#E2E8F0] px-3",
            sidebarCollapsed ? "justify-center" : "justify-between",
          )}
        >
          <Link href="/overview" aria-label="TexNexa Manufacturing Control Tower">
            <TexNexaLogo collapsed={sidebarCollapsed} />
          </Link>
        </div>

        <SidebarContent collapsed={sidebarCollapsed} />

        <div className="border-t border-[#E2E8F0] p-2">
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile / tablet drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[#E2E8F0] px-3">
              <Link
                href="/overview"
                onClick={() => setMobileNavOpen(false)}
                aria-label="TexNexa Manufacturing Control Tower"
              >
                <TexNexaLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <SidebarContent
              collapsed={false}
              onNavigate={() => setMobileNavOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
