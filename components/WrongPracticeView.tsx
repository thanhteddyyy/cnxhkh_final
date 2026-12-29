"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Home,
  Infinity as InfinityIcon,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { QuizQuestion } from "@/lib/quiz-types";
import { NeedsReviewBadge } from "@/components/NeedsReviewBadge";
import { ExplanationBox } from "@/components/ExplanationBox";

interface WrongPracticeViewProps {
  title: string;
  initialQuestions: QuizQuestion[];
  backLabel: string;
  onSolvedWrongId: (questionId: string) => void;
  onBack: () => void;
  onBackHome: () => void;
}

export function WrongPracticeView({
  title,
  initialQuestions,
  backLabel,
  onSolvedWrongId,
  onBack,
  onBackHome,
}: WrongPracticeViewProps) {
  const [roundQuestions, setRoundQuestions] =
    useState<QuizQuestion[]>(initialQuestions);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [stillWrongIds, setStillWrongIds] = useState<string[]>([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [done, setDone] = useState(false);

  const currentQuestion = roundQuestions[index];

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (done || selectedOption !== null || !currentQuestion) return;
      if (optionIndex < 0 || optionIndex >= currentQuestion.options.length) {
        return;
      }

      setSelectedOption(optionIndex);
      if (optionIndex === currentQuestion.answer) {
        setSolvedCount((c) => c + 1);
        onSolvedWrongId(currentQuestion.id);
      } else {
        setStillWrongIds((prev) =>
          prev.includes(currentQuestion.id)
            ? prev
            : [...prev, currentQuestion.id]
        );
      }
    },
    [currentQuestion, done, onSolvedWrongId, selectedOption]
  );

  useEffect(() => {
    if (done || selectedOption !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const keyNum = Number(event.key);
      if (
        event.key.length === 1 &&
        Number.isInteger(keyNum) &&
        keyNum >= 1 &&
        keyNum <= 4
      ) {
        if (currentQuestion && keyNum <= currentQuestion.options.length) {
          event.preventDefault();
          handleSelectOption(keyNum - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, done, handleSelectOption, selectedOption]);

  const handleNext = () => {
    if (selectedOption === null && currentQuestion) {
      // Bỏ qua -> vẫn giữ câu này trong danh sách sai
      setStillWrongIds((prev) =>
        prev.includes(currentQuestion.id)
          ? prev
          : [...prev, currentQuestion.id]
      );
    }
    if (index + 1 < roundQuestions.length) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setDone(true);
    }
  };

  const handleRetryRemaining = () => {
    const remaining = roundQuestions.filter((q) =>
      stillWrongIds.includes(q.id)
    );
    if (remaining.length === 0) return;
    setRoundQuestions(remaining);
    setIndex(0);
    setSelectedOption(null);
    setStillWrongIds([]);
    setSolvedCount(0);
    setDone(false);
  };

  if (done) {
    const remainingCount = stillWrongIds.length;
    return (
      <main className="min-h-screen w-full flex flex-col items-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-[680px] animate-result-enter">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[22px] sm:text-[24px] font-bold text-[var(--foreground)]">
                Hoàn thành lượt làm lại câu sai
              </h1>
              <p className="mt-1 text-sm text-[var(--muted)] tabular-nums">
                Đã làm đúng {solvedCount}/{roundQuestions.length} câu (đã xóa khỏi danh sách câu sai).{" "}
                {remainingCount > 0
                  ? `Còn ${remainingCount} câu vẫn được giữ để ôn tiếp.`
                  : "Không còn câu sai nào trong lượt này."}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={handleRetryRemaining}
                className="h-12 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Làm lại {remainingCount} câu còn sai
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className={`h-12 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                remainingCount === 0
                  ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                  : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="h-12 px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--foreground)] inline-flex items-center justify-center gap-2 hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Về trang chọn bài</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[460px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 text-center">
          <h1 className="text-lg font-semibold text-[var(--foreground)]">
            Không có câu sai nào
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Danh sách câu sai hiện đang trống.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 h-11 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
          >
            Về trang chọn bài
          </button>
        </div>
      </main>
    );
  }

  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === currentQuestion.answer;
  const isLast = index === roundQuestions.length - 1;

  return (
    <main className="min-h-screen w-full flex flex-col items-center px-4 sm:px-6 pb-10">
      <div className="w-full max-w-[680px]">
        <header className="flex flex-wrap items-center justify-between gap-2 pt-4 pb-3 border-b border-[var(--border)]">
          <div className="min-w-0">
            <div className="text-xs text-[var(--muted)] truncate">{title}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <div className="text-sm font-medium text-[var(--muted)] tabular-nums shrink-0">
                Câu{" "}
                <span className="font-semibold text-[var(--foreground)]">
                  {index + 1}
                </span>{" "}
                / {roundQuestions.length}
              </div>
              <NeedsReviewBadge needsReview={currentQuestion.needsReview} />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)]">
            <InfinityIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Không giới hạn giờ</span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </header>

        <section className="mt-6 sm:mt-10">
          <h1 className="text-[19px] sm:text-[22px] font-semibold leading-[1.48] tracking-[-0.01em] text-[var(--foreground)] max-w-[65ch] text-balance">
            {currentQuestion.question}
          </h1>

          <div
            className="mt-6 flex flex-col gap-3"
            role="group"
            aria-label="Các lựa chọn đáp án"
          >
            {currentQuestion.options.map((optionText, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const isCorrectOpt = optIdx === currentQuestion.answer;

              let optionStyle =
                "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]";
              let keycapStyle =
                "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--muted)]";
              let statusKind: "none" | "correct" | "wrong" | "reveal-correct" =
                "none";

              if (isAnswered) {
                if (isSelected && isCorrectOpt) {
                  optionStyle =
                    "border-[var(--correct)] bg-[var(--correct-bg)] text-[var(--foreground)]";
                  keycapStyle =
                    "border-[var(--correct)] bg-[var(--correct)] text-white";
                  statusKind = "correct";
                } else if (isSelected && !isCorrectOpt) {
                  optionStyle =
                    "border-[var(--wrong)] bg-[var(--wrong-bg)] text-[var(--foreground)]";
                  keycapStyle =
                    "border-[var(--wrong)] bg-[var(--wrong)] text-white";
                  statusKind = "wrong";
                } else if (isCorrectOpt) {
                  optionStyle =
                    "border-[var(--correct)] bg-[var(--correct-bg)] text-[var(--foreground)]";
                  keycapStyle =
                    "border-[var(--correct)] bg-[var(--correct)] text-white";
                  statusKind = "reveal-correct";
                } else {
                  optionStyle =
                    "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] opacity-60";
                  keycapStyle =
                    "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]";
                }
              }

              const statusNode =
                statusKind === "correct" ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--correct)] whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Đúng</span>
                  </span>
                ) : statusKind === "wrong" ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--wrong)] whitespace-nowrap">
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Sai</span>
                  </span>
                ) : statusKind === "reveal-correct" ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--correct)] whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Đáp án đúng</span>
                  </span>
                ) : null;

              return (
                <button
                  key={`${currentQuestion.id}-wp-${optIdx}`}
                  type="button"
                  disabled={isAnswered}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full min-h-[60px] px-4 py-3 rounded-xl border text-left flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3.5 transition-colors duration-150 ${
                    isAnswered ? "cursor-default" : "cursor-pointer"
                  } ${optionStyle}`}
                >
                  <span className="flex items-start sm:items-center gap-3 w-full sm:flex-1 min-w-0">
                    <span
                      className={`w-7 h-7 shrink-0 rounded-lg border flex items-center justify-center text-sm font-semibold tabular-nums mt-0.5 sm:mt-0 transition-colors duration-150 ${keycapStyle}`}
                      aria-hidden="true"
                    >
                      {optIdx + 1}
                    </span>
                    <span className="flex-1 min-w-0 text-[15px] sm:text-[16px] leading-[1.45]">
                      {optionText}
                    </span>
                  </span>

                  <span className="hidden sm:flex shrink-0 w-[124px] items-center justify-end">
                    {statusNode}
                  </span>
                  <span className="flex sm:hidden items-center h-5 pl-10">
                    {statusNode}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Phản hồi: đúng/sai, đáp án đúng và giải thích nếu có */}
          <div className="mt-5 min-h-[52px] flex flex-col gap-2.5 justify-center" aria-live="polite">
            {!isAnswered ? (
              <p className="text-sm text-[var(--muted)]">
                Chọn đáp án để kiểm tra. Trả lời đúng sẽ xóa câu này khỏi danh sách câu sai.
              </p>
            ) : isCorrect ? (
              <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--correct-border)] bg-[var(--correct-bg)] text-sm font-medium text-[var(--correct)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chính xác — đã xóa khỏi danh sách câu sai.</span>
              </div>
            ) : (
              <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-sm font-medium text-[var(--wrong)]">
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Chưa đúng — Đáp án đúng là lựa chọn{" "}
                  <strong className="tabular-nums">
                    {currentQuestion.answer + 1}
                  </strong>
                  . Câu này vẫn được giữ lại.
                </span>
              </div>
            )}
            {isAnswered && (
              <ExplanationBox explanation={currentQuestion.explanation} />
            )}
          </div>
        </section>

        <footer className="mt-6 pt-4 border-t border-[var(--border)] flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className={`h-11 px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
              isAnswered
                ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
            }`}
          >
            <span>
              {isLast
                ? "Hoàn tất"
                : isAnswered
                ? "Câu tiếp theo"
                : "Bỏ qua (giữ lại)"}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </main>
  );
}
