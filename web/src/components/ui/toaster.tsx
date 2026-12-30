"use client";

import { useEffect } from "react";
import { useToastStore } from "@/store/toast-store";

const toneStyles: Record<string, string> = {
  success: "border-[#cfe3d8] bg-[#f3f9f6] text-[#1f4d3a]",
  error: "border-[#efcfc9] bg-[#fbefed] text-[#8f2f24]",
  info: "border-[#d7e3ec] bg-[#f3f7fa] text-[#35566f]",
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => dismiss(t.id), 4200),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [toasts, dismiss]);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-[0_10px_30px_rgba(24,38,29,0.12)] ${toneStyles[t.tone]}`}
          role="status"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="leading-6">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded px-1 text-xs opacity-70 hover:opacity-100"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
