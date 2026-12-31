import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { isSupabasePublicConfigured } from "@/lib/env";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const supabaseConfigured = isSupabasePublicConfigured();
  return <AppShell supabaseConfigured={supabaseConfigured}>{children}</AppShell>;
}
