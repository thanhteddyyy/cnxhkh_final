import { Info } from "lucide-react";

interface ExplanationBoxProps {
  explanation?: string;
  className?: string;
}

export function ExplanationBox({
  explanation,
  className = "",
}: ExplanationBoxProps) {
  if (!explanation || explanation.trim().length === 0) {
    return null;
  }

  return (
    <div
      className={`w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-sm leading-[1.55] text-[var(--foreground)] flex items-start gap-2.5 ${className}`}
    >
      <Info
        className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]"
        aria-hidden="true"
      />
      <p className="min-w-0 flex-1">
        <span className="font-semibold text-[var(--foreground)]">
          Giải thích:{" "}
        </span>
        <span>{explanation}</span>
      </p>
    </div>
  );
}
