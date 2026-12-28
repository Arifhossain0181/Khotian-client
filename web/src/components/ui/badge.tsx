import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "border-[#e3ddd2] bg-[#f8f6f1] text-[#6a6254]",
        success: "border-[#cfe3d8] bg-[#edf6f1] text-[var(--forest)]",
        warning: "border-[#efe1b8] bg-[#fbf6ea] text-[#7a5b1a]",
        danger: "border-[#f0d4d0] bg-[var(--danger-bg)] text-[var(--danger)]",
        info: "border-[#d7e3ec] bg-[#eef3f7] text-[#3f5f78]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
