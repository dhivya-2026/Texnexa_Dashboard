import type { SelectHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>;
}

export function Select({ className, children, ref, ...props }: SelectProps) {
  return (
    <select
      ref={ref}
      className={cn(
        "h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 pr-7 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] focus:border-[#1E2A5A] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
