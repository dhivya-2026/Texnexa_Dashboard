import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
      <div className="max-w-md rounded-md border border-[#E2E8F0] bg-white p-6 text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          404 · Not Found
        </div>
        <h1 className="mt-2 text-lg font-bold text-[#0F172A]">Resource not found</h1>
        <p className="mt-1.5 text-xs leading-5 text-[#64748B]">
          The requested page or manufacturing record does not exist, or you do not have
          tenant access to view it.
        </p>
        <Link
          href="/overview"
          className="mt-4 inline-flex h-8 items-center rounded-md bg-[#1E2A5A] px-3.5 text-xs font-medium text-white hover:bg-[#172149]"
        >
          Return to Overview
        </Link>
      </div>
    </main>
  );
}
