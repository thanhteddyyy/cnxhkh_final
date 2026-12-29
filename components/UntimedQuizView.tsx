"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Infinity as InfinityIcon,
  Send,
  X,
  XCircle,
} from "lucide-react";
import type {
  QuestionAttemptRecord,
  QuizQuestion,
  UntimedLayout,
} from "@/lib/quiz-types";
import { NeedsReviewBadge } from "@/components/NeedsReviewBadge";
import { ExplanationBox } from "@/components/ExplanationBox";

interface UntimedQuizViewProps {
  setTitle: string;
  questions: QuizQuestion[];
  layout: UntimedLayout;
  onRecordWrong: (questionId: string) => void;
  onComplete: (records: QuestionAttemptRecord[]) => void;
  onExitToHome: () => void;
}

export function UntimedQuizView({
  setTitle,
  questions,
  layout,
  onRecordWrong,
  onComplete,
  onExitToHome,
}: UntimedQuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const buildRecords = useCallback((): QuestionAttemptRecord[] => {
    return questions.map((q, idx) => {
      const selected =
        typeof answers[q.id] === "number" ? answers[q.id] : null;
      const outcome =
        selected === null
          ? "skipped"
          : selected === q.answer
          ? "correct"
          : "wrong";
      return {
        questionId: q.id,
        questionIndex: idx,
        question: q,
        selectedIndex: selected,
        outcome,
        needsReview: q.needsReview,
      };
    });
  }, [answers, questions]);

  const handleSelectOption = useCallback(
    (question: QuizQuestion, optionIndex: number) => {
      if (typeof answers[question.id] === "number") return;
      if (optionIndex < 0 || optionIndex >= question.options.length) return;
      setAnswers((prev) => ({
        ...prev,
        [question.id]: optionIndex,
      }));
      if (optionIndex !== question.answer) {
        onRecordWrong(question.id);
      }
    },
    [answers, onRecordWrong]
  );

  // Phím 1–4 ở bố cục "Từng câu"
  useEffect(() => {
    if (layout !== "single" || showExitConfirm) return;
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
        const q = questions[currentIndex];
        if (
          q &&
          typeof answers[q.id] !== "number" &&
          keyNum <= q.options.length
        ) {
          event.preventDefault();
          handleSelectOption(q, keyNum - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answers, currentIndex, handleSelectOption, layout, questions, showExitConfirm]);

  const answeredCount = questions.reduce(
    (acc, q) => acc + (typeof answers[q.id] === "number" ? 1 : 0),
    0
  );
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.answer ? 1 : 0),
    0
  );
  const wrongCount = answeredCount - correctCount;

  const renderQuestionBlock = (question: QuizQuestion, idx: number, isHeading: boolean) => {
    const selected =
      typeof answers[question.id] === "number" ? answers[question.id] : null;
    const isAnswered = selected !== null;
    const isCorrect = isAnswered && selected === question.answer;

    const HeadingTag = isHeading ? "h1" : "h2";

    return (
      <section key={question.id} className={layout === "all" ? "py-6 first:pt-2" : ""}>
        {layout === "all" && (
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[var(--muted)] tabular-nums">
              Câu{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {idx + 1}
              </span>{" "}
              / {questions.length}
            </span>
            <NeedsReviewBadge needsReview={question.needsReview} />
          </div>
        )}

        <HeadingTag className="text-[18px] sm:text-[21px] font-semibold leading-[1.48] tracking-[-0.01em] text-[var(--foreground)] max-w-[65ch] text-balance">
          {question.question}
        </HeadingTag>

        <div
          className="mt-5 flex flex-col gap-3"
          role="group"
          aria-label={`Các lựa chọn cho câu ${idx + 1}`}
        >
          {question.options.map((optText, optIdx) => {
            const isSelected = selected === optIdx;
            const isCorrectOpt = optIdx === question.answer;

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
                key={`${question.id}-opt-${optIdx}`}
                type="button"
                disabled={isAnswered}
                aria-pressed={isSelected}
                onClick={() => handleSelectOption(question, optIdx)}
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
                    {optText}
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

        {/* Phản hồi ngay dưới lựa chọn, kèm giải thích nếu có */}
        <div className="mt-4 min-h-[48px] flex flex-col gap-2.5 justify-center" aria-live="polite">
          {!isAnswered ? (
            <p className="text-sm text-[var(--muted)]">
              {layout === "single"
                ? `Chọn bằng chuột, chạm hoặc nhấn phím 1–${question.options.length}.`
                : "Chọn đáp án để xem đúng/sai ngay."}
            </p>
          ) : isCorrect ? (
            <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--correct-border)] bg-[var(--correct-bg)] text-sm font-medium text-[var(--correct)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chính xác.</span>
            </div>
          ) : (
            <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-sm font-medium text-[var(--wrong)]">
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Chưa đúng — Đáp án đúng là lựa chọn{" "}
                <strong className="tabular-nums">{question.answer + 1}</strong>.
              </span>
            </div>
          )}
          {isAnswered && <ExplanationBox explanation={question.explanation} />}
        </div>
      </section>
    );
  };

  if (layout === "all") {
    return (
      <main className="min-h-screen w-full flex flex-col">
        <header className="sticky top-0 z-20 bg-[var(--background)] border-b border-[var(--border)]">
          <div className="w-full max-w-[760px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-[var(--muted)] truncate">
                Quiz không bấm giờ · {setTitle}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm font-medium tabular-nums">
                <span className="text-[var(--foreground)]">
                  {answeredCount}/{questions.length} đã làm
                </span>
                <span className="text-[var(--correct)]">Đúng {correctCount}</span>
                <span className="text-[var(--wrong)]">Sai {wrongCount}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onComplete(buildRecords())}
                className="h-9 px-3.5 rounded-lg bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Xem kết quả</span>
              </button>
              <button
                type="button"
                onClick={() => setShowExitConfirm((v) => !v)}
                className="h-9 px-2.5 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Thoát</span>
              </button>
            </div>
          </div>
        </header>

        <div className="w-full max-w-[760px] mx-auto px-4 sm:px-6 py-4 pb-12">
          {showExitConfirm && (
            <div
              role="region"
              aria-label="Xác nhận thoát"
              className="mb-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <p className="text-sm text-[var(--foreground)]">
                Các câu đã trả lời sai đã được lưu vào danh sách câu sai. Bạn có muốn quay về trang chọn bài?
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
                >
                  Tiếp tục
                </button>
                <button
                  type="button"
                  onClick={onExitToHome}
                  className="h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                >
                  Về trang chọn bài
                </button>
              </div>
            </div>
          )}

          <div className="divide-y divide-[var(--border)]">
            {questions.map((q, idx) => renderQuestionBlock(q, idx, false))}
          </div>

          <div className="mt-8 pt-5 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-sm text-[var(--muted)] tabular-nums">
              Đã trả lời {answeredCount}/{questions.length} câu (câu chưa làm sẽ tính là bỏ trống).
            </span>
            <button
              type="button"
              onClick={() => onComplete(buildRecords())}
              className="h-11 px-6 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Xem kết quả</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Bố cục "Từng câu"
  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;
  const isLast = currentIndex === questions.length - 1;
  const isCurrentAnswered = typeof answers[currentQuestion.id] === "number";

  return (
    <main className="min-h-screen w-full flex flex-col items-center px-4 sm:px-6 pb-10">
      <div className="w-full max-w-[680px]">
        <header className="flex flex-wrap items-center justify-between gap-2 pt-4 pb-3 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="text-sm font-medium text-[var(--muted)] tabular-nums shrink-0">
              Câu{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {currentIndex + 1}
              </span>{" "}
              / {questions.length}
            </div>
            <NeedsReviewBadge needsReview={currentQuestion.needsReview} />
          </div>

          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)]">
            <InfinityIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Không giới hạn giờ</span>
          </div>

          <button
            type="button"
            onClick={() => setShowExitConfirm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Thoát</span>
          </button>
        </header>

        {showExitConfirm && (
          <div
            role="region"
            aria-label="Xác nhận thoát"
            className="mt-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p className="text-sm text-[var(--foreground)]">
              Các câu chưa làm sẽ tính là bỏ trống nếu kết thúc ngay.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
              >
                Tiếp tục
              </button>
              <button
                type="button"
                onClick={() => onComplete(buildRecords())}
                className="h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                Xem kết quả
              </button>
              <button
                type="button"
                onClick={onExitToHome}
                className="h-9 px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                Về trang chọn
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 sm:mt-10">
          {renderQuestionBlock(currentQuestion, currentIndex, true)}
        </div>

        {/* Điều hướng thủ công: bấm nút mới sang câu kế */}
        <footer className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="h-11 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--foreground)] inline-flex items-center gap-2 hover:bg-[var(--surface-subtle)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Câu trước</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={() => onComplete(buildRecords())}
              className="h-11 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <span>Xem kết quả</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
              }
              className={`h-11 px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                isCurrentAnswered
                  ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                  : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              <span>{isCurrentAnswered ? "Câu tiếp theo" : "Bỏ qua"}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </main>
  );
}
