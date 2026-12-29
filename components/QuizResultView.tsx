"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Home,
  MinusCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { QuestionAttemptRecord } from "@/lib/quiz-types";
import { NeedsReviewBadge } from "@/components/NeedsReviewBadge";
import { ExplanationBox } from "@/components/ExplanationBox";

interface QuizResultViewProps {
  setTitle: string;
  modeLabel: string;
  totalQuestions: number;
  records: QuestionAttemptRecord[];
  onRetryWrong: () => void;
  onRestart: () => void;
  onBackHome: () => void;
}

function formatVietnameseScore(score: number): string {
  if (Number.isInteger(score)) {
    return String(score);
  }
  return score.toFixed(1).replace(".", ",");
}

export function QuizResultView({
  setTitle,
  modeLabel,
  totalQuestions,
  records,
  onRetryWrong,
  onRestart,
  onBackHome,
}: QuizResultViewProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const correctCount = records.filter((r) => r.outcome === "correct").length;
  const wrongCount = records.filter((r) => r.outcome === "wrong").length;
  const skippedCount = records.filter((r) => r.outcome === "skipped").length;
  const wrongOrSkippedCount = wrongCount + skippedCount;

  const score10 =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100) / 10
      : 0;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center px-4 sm:px-6 py-8 sm:py-12">
      <div className="w-full max-w-[680px] animate-result-enter">
        <header className="flex items-start gap-3.5">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <Award className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[22px] sm:text-[24px] font-bold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]">
              Hoàn thành bài làm
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {setTitle} · {modeLabel}
            </p>
          </div>
        </header>

        {/* Tổng hợp điểm */}
        <section
          aria-label="Tổng hợp điểm số"
          className="mt-6 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] overflow-hidden"
        >
          <div className="px-5 py-5 flex items-baseline justify-between gap-4 border-b border-[var(--border)]">
            <span className="text-sm font-medium text-[var(--muted)]">
              Điểm số
            </span>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-[28px] sm:text-[32px] font-bold leading-none text-[var(--foreground)]">
                {formatVietnameseScore(score10)}
              </span>
              <span className="text-base font-medium text-[var(--muted)]">
                / 10
              </span>
              <span className="ml-1 text-sm text-[var(--muted)]">
                ({correctCount}/{totalQuestions} đúng)
              </span>
            </div>
          </div>

          <dl className="divide-y divide-[var(--border)]">
            <div className="px-5 py-3.5 flex items-center justify-between gap-4">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--correct)] shrink-0"
                  aria-hidden="true"
                />
                <span>Đúng</span>
              </dt>
              <dd className="text-base font-semibold text-[var(--correct)] tabular-nums">
                {correctCount}
              </dd>
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between gap-4">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                <XCircle
                  className="w-4 h-4 text-[var(--wrong)] shrink-0"
                  aria-hidden="true"
                />
                <span>Sai</span>
              </dt>
              <dd className="text-base font-semibold text-[var(--wrong)] tabular-nums">
                {wrongCount}
              </dd>
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between gap-4">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                <MinusCircle
                  className="w-4 h-4 text-[var(--warning)] shrink-0"
                  aria-hidden="true"
                />
                <span>Bỏ trống</span>
              </dt>
              <dd className="text-base font-semibold text-[var(--warning)] tabular-nums">
                {skippedCount}
              </dd>
            </div>
          </dl>
        </section>

        {/* Hành động chính và phụ */}
        <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
          {wrongOrSkippedCount > 0 ? (
            <>
              <button
                type="button"
                onClick={onRetryWrong}
                className="flex-1 sm:flex-none sm:min-w-[200px] h-12 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Làm lại câu sai ({wrongOrSkippedCount})
                </span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="flex-1 sm:flex-none h-12 px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--surface-subtle)] transition-colors duration-150 cursor-pointer"
              >
                <span>Làm lại từ đầu</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 sm:flex-none sm:min-w-[200px] h-12 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Làm lại từ đầu</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackHome}
            className="flex-1 sm:flex-none h-12 px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--surface-subtle)] transition-colors duration-150 cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Về trang chọn bài</span>
          </button>
        </div>

        {/* Chi tiết từng câu — hiện đáp án đúng và giải thích nếu có */}
        <section aria-label="Kết quả từng câu" className="mt-8">
          <h2 className="text-sm font-semibold text-[var(--muted)] mb-3">
            Chi tiết từng câu (chạm để xem đáp án và giải thích)
          </h2>
          <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {records.map((record) => {
              const isOpen = Boolean(expandedIds[record.questionId]);
              const q = record.question;
              const correctLabel = q.options[q.answer] ?? "";
              const chosenLabel =
                record.selectedIndex !== null
                  ? q.options[record.selectedIndex] ?? ""
                  : null;

              return (
                <li key={record.questionId} className="py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleExpand(record.questionId)}
                    className="w-full py-1.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-[var(--foreground)] tabular-nums">
                        Câu {record.questionIndex + 1}
                      </span>
                      <NeedsReviewBadge needsReview={record.needsReview} />
                    </span>

                    <span className="flex items-center gap-2 shrink-0">
                      {record.outcome === "correct" ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--correct)]">
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Đúng</span>
                        </span>
                      ) : record.outcome === "wrong" ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--wrong)]">
                          <XCircle
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">
                            Sai (chọn{" "}
                            {record.selectedIndex !== null
                              ? record.selectedIndex + 1
                              : "—"}
                            )
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--warning)]">
                          <MinusCircle
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Bỏ trống</span>
                        </span>
                      )}
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--muted)] transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-2 mb-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm space-y-2">
                      <p className="font-medium text-[var(--foreground)] leading-[1.5]">
                        {q.question}
                      </p>
                      {chosenLabel !== null && record.outcome === "wrong" && (
                        <p className="text-[var(--wrong)]">
                          Bạn đã chọn: {record.selectedIndex! + 1}. {chosenLabel}
                        </p>
                      )}
                      <p className="font-medium text-[var(--correct)]">
                        Đáp án đúng: {q.answer + 1}. {correctLabel}
                      </p>
                      <ExplanationBox explanation={q.explanation} className="mt-1" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
