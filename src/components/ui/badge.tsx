import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "indigo" | "teal" | "success" | "warning" | "critical";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
  indigo: "bg-[#EEF2FF] text-[#1E2A5A] border-[#C7D2FE]",
  teal: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
  success: "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]",
  warning: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]",
  critical: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
