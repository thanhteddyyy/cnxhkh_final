"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  LayoutGrid,
  Send,
  X,
} from "lucide-react";
import type {
  QuestionAttemptRecord,
  QuizQuestion,
} from "@/lib/quiz-types";
import { NeedsReviewBadge } from "@/components/NeedsReviewBadge";

interface ExamModeViewProps {
  setTitle: string;
  questions: QuizQuestion[];
  durationMinutes: number;
  onComplete: (records: QuestionAttemptRecord[]) => void;
  onExitToHome: () => void;
}

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamModeView({
  setTitle,
  questions,
  durationMinutes,
  onComplete,
  onExitToHome,
}: ExamModeViewProps) {
  const totalDurationMs = Math.max(60_000, durationMinutes * 60 * 1000);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remainingMs, setRemainingMs] = useState(totalDurationMs);
  const [showGridMobile, setShowGridMobile] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const deadlineRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submittedRef = useRef<boolean>(false);
  const answersRef = useRef<Record<string, number>>(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const finalizeSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    clearTimer();

    const currentAnswers = answersRef.current;
    const records: QuestionAttemptRecord[] = questions.map((q, idx) => {
      const selected =
        typeof currentAnswers[q.id] === "number" ? currentAnswers[q.id] : null;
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
    onComplete(records);
  }, [clearTimer, onComplete, questions]);

  // Đếm ngược cho cả bài theo deadline
  useEffect(() => {
    submittedRef.current = false;
    deadlineRef.current = Date.now() + totalDurationMs;

    intervalRef.current = setInterval(() => {
      const rem = Math.max(0, deadlineRef.current - Date.now());
      setRemainingMs(rem);
      if (rem <= 0) {
        finalizeSubmit();
      }
    }, 200);

    return () => {
      clearTimer();
    };
  }, [clearTimer, finalizeSubmit, totalDurationMs]);

  const answeredCount = questions.reduce(
    (acc, q) => acc + (typeof answers[q.id] === "number" ? 1 : 0),
    0
  );
  const unansweredCount = questions.length - answeredCount;
  const isCritical = remainingMs <= 60_000;
  const progressPercent = Math.min(
    100,
    Math.max(0, (remainingMs / totalDurationMs) * 100)
  );
  const currentQuestion = questions[currentIndex];

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (submittedRef.current || showSubmitConfirm || showExitConfirm) return;
      const q = questions[currentIndex];
      if (!q || optionIndex < 0 || optionIndex >= q.options.length) return;
      setAnswers((prev) => ({
        ...prev,
        [q.id]: optionIndex,
      }));
    },
    [currentIndex, questions, showExitConfirm, showSubmitConfirm]
  );

  const handleRequestSubmit = () => {
    setShowExitConfirm(false);
    if (unansweredCount > 0) {
      setShowSubmitConfirm(true);
    } else {
      finalizeSubmit();
    }
  };

  // Phím 1–4 chọn đáp án, phím mũi tên trái/phải đổi câu
  useEffect(() => {
    if (showSubmitConfirm || showExitConfirm) return;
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

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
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
        if (q && keyNum <= q.options.length) {
          event.preventDefault();
          handleSelectOption(keyNum - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentIndex,
    handleSelectOption,
    questions,
    showExitConfirm,
    showSubmitConfirm,
  ]);

  if (!currentQuestion) return null;
  const selectedIndex =
    typeof answers[currentQuestion.id] === "number"
      ? answers[currentQuestion.id]
      : null;

  const renderNumberGrid = (onPick?: () => void) => (
    <div
      className="grid grid-cols-5 gap-2"
      role="navigation"
      aria-label="Bảng số câu"
    >
      {questions.map((q, idx) => {
        const isCurrent = idx === currentIndex;
        const isAnswered = typeof answers[q.id] === "number";
        let cls =
          "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-subtle)]";
        if (isAnswered) {
          cls =
            "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold";
        }
        if (isCurrent) {
          cls = isAnswered
            ? "border-[var(--accent)] bg-[var(--accent)] text-white font-semibold"
            : "border-[var(--foreground)] bg-[var(--surface)] text-[var(--foreground)] font-semibold ring-1 ring-[var(--foreground)]";
        }

        return (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setCurrentIndex(idx);
              onPick?.();
            }}
            aria-label={`Câu ${idx + 1}${isAnswered ? ", đã trả lời" : ", chưa trả lời"}`}
            aria-current={isCurrent ? "step" : undefined}
            className={`h-9 rounded-lg border text-xs tabular-nums transition-colors duration-150 cursor-pointer ${cls}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <main className="min-h-screen w-full flex flex-col">
      {/* Thanh trên cố định */}
      <header className="sticky top-0 z-20 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[var(--muted)] truncate">
              Thi · {setTitle}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <span className="text-sm font-medium text-[var(--muted)] tabular-nums shrink-0">
                Câu{" "}
                <span className="font-semibold text-[var(--foreground)]">
                  {currentIndex + 1}
                </span>{" "}
                / {questions.length}
              </span>
              <NeedsReviewBadge needsReview={currentQuestion.needsReview} />
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-sm font-semibold tabular-nums shrink-0 transition-colors duration-150 ${
              isCritical
                ? "border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-[var(--timer-critical)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
            }`}
            aria-label={`Thời gian còn lại ${formatClock(remainingMs)}`}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formatClock(remainingMs)}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowGridMobile((v) => !v)}
              aria-expanded={showGridMobile}
              aria-label="Mở bảng số câu"
              className="lg:hidden h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--foreground)] inline-flex items-center gap-1 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowSubmitConfirm(false);
                setShowExitConfirm((v) => !v);
              }}
              className="h-9 px-2.5 sm:px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
          </div>
        </div>

        {/* Thanh thời gian mảnh */}
        <div className="h-1 w-full bg-[var(--border)] overflow-hidden">
          <div
            className={`h-full transition-[background-color] duration-150 ${
              isCritical ? "bg-[var(--timer-critical)]" : "bg-[var(--accent)]"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <div className="w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-6 flex-1">
        {/* Xác nhận thoát */}
        {showExitConfirm && (
          <div
            role="region"
            aria-label="Xác nhận thoát bài thi"
            className="mb-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p className="text-sm text-[var(--foreground)]">
              Thoát giữa chừng sẽ không lưu kết quả lần thi này. Bạn có muốn quay về trang chọn bài?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
              >
                Tiếp tục thi
              </button>
              <button
                type="button"
                onClick={() => {
                  clearTimer();
                  onExitToHome();
                }}
                className="h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                Về trang chọn bài
              </button>
            </div>
          </div>
        )}

        {/* Xác nhận nộp khi còn câu trống */}
        {showSubmitConfirm && (
          <div
            role="region"
            aria-label="Xác nhận nộp bài"
            className="mb-5 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p className="text-sm font-medium text-[var(--warning)] tabular-nums">
              Còn {unansweredCount} câu chưa chọn đáp án (sẽ tính là bỏ trống). Bạn có chắc muốn nộp bài?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={finalizeSubmit}
                className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        )}

        {/* Bảng số câu thu gọn trên mobile */}
        {showGridMobile && (
          <div className="lg:hidden mb-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--muted)] mb-3 tabular-nums">
              <span>Đã làm: {answeredCount}/{questions.length}</span>
              <span>Chưa làm: {unansweredCount}</span>
            </div>
            {renderNumberGrid(() => setShowGridMobile(false))}
            <button
              type="button"
              onClick={() => {
                setShowGridMobile(false);
                handleRequestSubmit();
              }}
              className="mt-4 w-full h-10 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nộp bài</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_268px] gap-6 lg:gap-8 items-start">
          {/* Câu hỏi hiện tại */}
          <section className="min-w-0">
            <h1 className="text-[19px] sm:text-[22px] font-semibold leading-[1.48] tracking-[-0.01em] text-[var(--foreground)] max-w-[65ch] text-balance">
              {currentQuestion.question}
            </h1>

            <div
              className="mt-6 flex flex-col gap-3"
              role="group"
              aria-label="Các lựa chọn đáp án"
            >
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={`${currentQuestion.id}-opt-${idx}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full min-h-[60px] px-4 py-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]"
                        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 shrink-0 rounded-lg border flex items-center justify-center text-sm font-semibold tabular-nums transition-colors duration-150 ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--muted)]"
                      }`}
                      aria-hidden="true"
                    >
                      {idx + 1}
                    </span>
                    <span className="flex-1 min-w-0 text-[15px] sm:text-[16px] leading-[1.45]">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[var(--muted)]">
              Chế độ Thi không hiện đúng/sai khi đang làm. Bạn có thể đổi đáp án tự do bằng chuột, chạm hoặc phím{" "}
              <span className="font-semibold text-[var(--foreground)] tabular-nums">
                1–{currentQuestion.options.length}
              </span>
              ; dùng phím mũi tên để chuyển câu.
            </p>

            {/* Điều hướng câu */}
            <footer className="mt-6 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="h-11 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--foreground)] inline-flex items-center gap-2 hover:bg-[var(--surface-subtle)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Câu trước</span>
              </button>

              <div className="flex items-center gap-2">
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((i) =>
                        Math.min(questions.length - 1, i + 1)
                      )
                    }
                    className="h-11 px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--foreground)] inline-flex items-center gap-2 hover:bg-[var(--surface-subtle)] cursor-pointer"
                  >
                    <span>Câu tiếp</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleRequestSubmit}
                  className="lg:hidden h-11 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Nộp bài</span>
                </button>
              </div>
            </footer>
          </section>

          {/* Bảng số câu bên phải (desktop) */}
          <aside className="hidden lg:block sticky top-[88px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--muted)] mb-3 tabular-nums">
              <span>Bảng số câu</span>
              <span>
                {answeredCount}/{questions.length} đã làm
              </span>
            </div>

            {renderNumberGrid()}

            <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
              <span>Chưa trả lời: {unansweredCount}</span>
            </div>

            <button
              type="button"
              onClick={handleRequestSubmit}
              className="mt-3 w-full h-11 px-4 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] transition-colors duration-150 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nộp bài</span>
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
