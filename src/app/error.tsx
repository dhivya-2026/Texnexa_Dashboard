"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error reference without exposing secrets to user UI
    console.error("TexNexa runtime boundary:", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
      <div className="max-w-md rounded-md border border-[#FECACA] bg-white p-6 text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
          Application Error
        </div>
        <h1 className="mt-2 text-lg font-bold text-[#0F172A]">
          Something went wrong loading this view
        </h1>
        <p className="mt-1.5 text-xs leading-5 text-[#64748B]">
          Please retry the action. If the issue persists, check server logs with reference{" "}
          <code className="rounded bg-[#F1F5F9] px-1">{error.digest ?? "local"}</code>.
        </p>
        <div className="mt-4 flex justify-center">
          <Button onClick={reset} variant="primary" size="sm">
            Retry
          </Button>
        </div>
      </div>
    </div>
  );
}
