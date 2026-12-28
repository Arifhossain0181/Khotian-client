"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

const TONE_MAP = {
  UPLOADED: "neutral",
  SCANNING: "info",
  QUARANTINED: "danger",
  QUEUED: "warning",
  PROCESSING: "warning",
  NEEDS_REVIEW: "warning",
  COMPLETED: "success",
  FAILED: "danger",
} as const;

type KnownStatus = keyof typeof TONE_MAP;

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("documents.status");
  const tone = status in TONE_MAP ? TONE_MAP[status as KnownStatus] : "neutral";
  const label = status in TONE_MAP ? t(status as KnownStatus) : status;

  return <Badge tone={tone}>{label}</Badge>;
}
