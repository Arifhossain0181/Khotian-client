import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--line)] bg-[#fffdfa] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-[#a39a8b] focus:border-[var(--moss)] focus:ring-4 focus:ring-[rgba(46,107,82,0.08)]",
        className,
      )}
      {...props}
    />
  );
}
