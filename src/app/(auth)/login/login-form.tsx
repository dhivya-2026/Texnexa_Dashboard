"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface LoginFormProps {
  supabaseConfigured: boolean;
  nextPath: string;
}

export function LoginForm({ supabaseConfigured, nextPath }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase Auth is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local during Stage 5.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      window.location.assign(nextPath);
    } catch {
      setErrorMsg("Unable to reach authentication service. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {!supabaseConfigured ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-5 text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
          <div>
            <div className="font-semibold">Stage 2 — Supabase Not Linked</div>
            <p className="mt-0.5">
              Live authentication is inactive because no Supabase project is provisioned yet.
              Credentials are never simulated. You may inspect the standalone application shell
              directly.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="email" className="mb-1 block text-xs font-medium text-[#334155]">
            Work Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={!supabaseConfigured || submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-xs font-medium text-[#334155]">
            Password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={!supabaseConfigured || submitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />
        </div>

        {errorMsg ? (
          <div role="alert" className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
            {errorMsg}
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!supabaseConfigured || submitting}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{submitting ? "Signing in..." : "Sign in with Supabase Auth"}</span>
        </Button>
      </form>

      {!supabaseConfigured ? (
        <div className="border-t border-[#E2E8F0] pt-3">
          <Link
            href="/overview"
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#1E2A5A] transition-colors hover:bg-[#EEF2FF]"
          >
            <span>Open Stage 2 Application Shell</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
