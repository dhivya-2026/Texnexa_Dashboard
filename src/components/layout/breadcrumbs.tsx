"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

const SEGMENT_LABELS: Record<string, string> = {
  overview: "Overview",
  manufacturing: "Manufacturing",
  quality: "Quality Intelligence",
  video: "Video Intelligence",
  production: "Production Intelligence",
  machines: "Machine Intelligence",
  predictive: "Predictive Intelligence",
  alerts: "Alerts & Investigations",
  analytics: "Analytics & Reports",
  "data-ai": "Data & AI Management",
  integrations: "Integrations",
  admin: "Administration",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-[#64748B]">
      <Link href="/overview" className="hover:text-[#1E2A5A]">
        TexNexa
      </Link>
      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}`;
        const label = SEGMENT_LABELS[segment] ?? segment;
        const isLast = index === segments.length - 1;

        return (
          <span key={href} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
            {isLast ? (
              <span className="font-medium text-[#0F172A]">{label}</span>
            ) : (
              <Link href={href} className="hover:text-[#1E2A5A]">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
