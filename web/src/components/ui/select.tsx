import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-[var(--line)] bg-[#fffdfa] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--moss)] focus:ring-4 focus:ring-[rgba(46,107,82,0.08)]",
        className,
      )}
      {...props}
    />
  );
}
