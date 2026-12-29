"use client";

import { HelpCircle } from "lucide-react";

interface NeedsReviewBadgeProps {
  needsReview: boolean;
}

export function NeedsReviewBadge({ needsReview }: NeedsReviewBadgeProps) {
  if (!needsReview) return null;

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--muted)] whitespace-nowrap">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Cần kiểm tra lại</span>
    </span>
  );
}
