import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { GlobalFilterBar } from "@/components/layout/global-filter-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { WorkspaceProvider } from "@/components/layout/workspace-context";

export interface AppShellProps {
  children: ReactNode;
  supabaseConfigured: boolean;
}

export function AppShell({ children, supabaseConfigured }: AppShellProps) {
  return (
    <WorkspaceProvider supabaseConfigured={supabaseConfigured}>
      <div className="flex min-h-screen w-full bg-[#F8FAFC] text-[#0F172A]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <GlobalFilterBar />
          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6">
            <Breadcrumbs />
            {children}
          </main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
