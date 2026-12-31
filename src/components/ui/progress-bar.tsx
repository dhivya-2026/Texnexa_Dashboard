import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  tone = "indigo",
  className,
}: {
  value: number;
  tone?: "indigo" | "teal" | "success" | "warning" | "critical";
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fillClasses = {
    indigo: "bg-[#1E2A5A]",
    teal: "bg-[#0F766E]",
    success: "bg-[#16A34A]",
    warning: "bg-[#D97706]",
    critical: "bg-[#DC2626]",
  };
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]", className)}
    >
      <div
        className={cn("h-full transition-[width] duration-300", fillClasses[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
