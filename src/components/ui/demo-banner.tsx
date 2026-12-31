import { FlaskConical } from "lucide-react";

export interface DemoBannerProps {
  supabaseConfigured: boolean;
  compact?: boolean;
}

/**
 * Unmissable industrial provenance notice displayed whenever live Supabase
 * telemetry is unavailable and clearly labelled demonstration data is shown.
 */
export function DemoBanner({ supabaseConfigured, compact = false }: DemoBannerProps) {
  if (supabaseConfigured) return null;

  return (
    <div
      role="status"
      className={
        compact
          ? "flex items-center gap-2 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-[11px] text-[#1E2A5A]"
          : "flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2 text-xs text-[#1E2A5A]"
      }
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#1E2A5A]" aria-hidden="true" />
        <span>
          <strong>Demo Data Mode:</strong> Hosted Supabase is not linked yet. Displayed metrics,
          machines, inspections, and alerts are clearly labelled <strong>Demo</strong> records —
          not live factory telemetry.
        </span>
      </div>
      {!compact ? (
        <span className="rounded border border-[#C7D2FE] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1E2A5A]">
          Offline · Demo Adapter
        </span>
      ) : null}
    </div>
  );
}
