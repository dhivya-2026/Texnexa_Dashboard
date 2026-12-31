import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { TexNexaLogo } from "@/components/layout/texnexa-logo";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { isSupabasePublicConfigured } from "@/lib/env";
import { sanitizeRelativeRedirect } from "@/lib/utils";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const supabaseConfigured = isSupabasePublicConfigured();
  const nextPath = sanitizeRelativeRedirect(params.next, "/overview");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md rounded-md border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <TexNexaLogo />
          <DataStatusPill
            status={supabaseConfigured ? "live" : "offline"}
            labelOverride={supabaseConfigured ? "Auth Ready" : "Unconfigured"}
          />
        </div>

        <div className="mt-4">
          <h1 className="text-lg font-bold tracking-tight text-[#0F172A]">
            Sign in to TexNexa
          </h1>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">
            Standalone manufacturing intelligence workspace. Organisation and factory access are
            enforced at the database layer via PostgreSQL Row Level Security.
          </p>
        </div>

        <div className="mt-5">
          <LoginForm supabaseConfigured={supabaseConfigured} nextPath={nextPath} />
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-[#E2E8F0] pt-3 text-[11px] text-[#64748B]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
          <span>Independent application deployment — isolated from public marketing site.</span>
        </div>
      </div>
    </main>
  );
}
