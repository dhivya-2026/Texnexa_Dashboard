import { cn } from "@/lib/utils";

export interface TexNexaLogoProps {
  collapsed?: boolean;
  className?: string;
}

/** Minimal geometric industrial mark for TexNexa (#1E2A5A indigo + #0F766E teal). */
export function TexNexaLogo({ collapsed = false, className }: TexNexaLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="6" fill="#1E2A5A" />
        {/* Interlaced warp & weft geometric motif */}
        <path d="M8 11H24" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" />
        <path d="M8 21H24" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" opacity="0.55" />
        <path d="M12 7V25" stroke="#2DD4BF" strokeWidth="2" strokeLinecap="square" />
        <path d="M20 7V25" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" opacity="0.85" />
        <rect x="14.5" y="13.5" width="3" height="5" fill="#0F766E" />
      </svg>
      {!collapsed ? (
        <div className="min-w-0 leading-tight">
          <div className="text-[15px] font-bold tracking-tight text-[#1E2A5A]">
            Tex<span className="text-[#0F766E]">Nexa</span>
          </div>
          <div className="truncate text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            Mfg Intelligence
          </div>
        </div>
      ) : null}
    </div>
  );
}
