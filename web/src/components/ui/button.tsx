import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--moss)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--forest)] text-[#f7f4ee] shadow-sm hover:bg-[var(--forest-dark)]",
        secondary:
          "border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--paper-warm)]",
        ghost: "text-[var(--ink-muted)] hover:bg-[var(--paper-warm)] hover:text-[var(--ink)]",
        danger:
          "border border-[#efcfc9] bg-[var(--danger-bg)] text-[#8f2f24] hover:bg-[#f7e2de]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-11 px-5 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
