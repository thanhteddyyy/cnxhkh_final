"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  SlidersHorizontal,
  X,
  XCircle,
} from "lucide-react";
import type {
  AnswerOutcome,
  QuestionAttemptRecord,
  QuizQuestion,
} from "@/lib/quiz-types";
import {
  MAX_TIMED_SECONDS,
  MIN_TIMED_SECONDS,
  clampTimedSeconds,
} from "@/lib/storage";
import { NeedsReviewBadge } from "@/components/NeedsReviewBadge";

const TIME_PRESETS = [5, 10, 15, 30, 45, 60];
const FEEDBACK_DURATION_MS = 1500;
const TIMER_TICK_MS = 50;

interface QuizPlayViewProps {
  setTitle: string;
  questions: QuizQuestion[];
  initialSeconds: number;
  onSecondsChange: (seconds: number) => void;
  onComplete: (records: QuestionAttemptRecord[]) => void;
  onExitToHome: () => void;
}

export function QuizPlayView({
  setTitle,
  questions,
  initialSeconds,
  onSecondsChange,
  onComplete,
  onExitToHome,
}: QuizPlayViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"answering" | "feedback">("answering");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [lastOutcome, setLastOutcome] = useState<AnswerOutcome | null>(null);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(
    clampTimedSeconds(initialSeconds)
  );
  const [remainingMs, setRemainingMs] = useState(
    clampTimedSeconds(initialSeconds) * 1000
  );
  const [customSecondsInput, setCustomSecondsInput] = useState(
    String(clampTimedSeconds(initialSeconds))
  );
  const [showTimeMenu, setShowTimeMenu] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const deadlineRef = useRef<number>(0);
  const pausedRemainingMsRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questionRunIdRef = useRef<number>(0);
  const recordsRef = useRef<QuestionAttemptRecord[]>([]);
  const currentIndexRef = useRef<number>(0);
  const secondsPerQuestionRef = useRef<number>(clampTimedSeconds(initialSeconds));
  const timeMenuRef = useRef<HTMLDivElement | null>(null);
  const startCountdownRef = useRef<((durationMs: number, runId: number) => void) | null>(
    null
  );

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    secondsPerQuestionRef.current = secondsPerQuestion;
  }, [secondsPerQuestion]);

  const clearAllTimers = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (advanceTimeoutRef.current !== null) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
  }, []);

  const upsertRecord = useCallback((record: QuestionAttemptRecord) => {
    const prev = recordsRef.current;
    const idx = prev.findIndex((r) => r.questionId === record.questionId);
    if (idx === -1) {
      recordsRef.current = [...prev, record];
    } else {
      const next = [...prev];
      next[idx] = record;
      recordsRef.current = next;
    }
  }, []);

  const advanceFrom = useCallback(
    (expectedRunId: number) => {
      if (questionRunIdRef.current !== expectedRunId) return;
      clearAllTimers();
      const nextRunId = expectedRunId + 1;
      questionRunIdRef.current = nextRunId;

      const idx = currentIndexRef.current;
      if (idx + 1 < questions.length) {
        const nextIndex = idx + 1;
        const durationMs = secondsPerQuestionRef.current * 1000;
        currentIndexRef.current = nextIndex;
        setCurrentIndex(nextIndex);
        setPhase("answering");
        setSelectedOption(null);
        setLastOutcome(null);
        setShowTimeMenu(false);
        setRemainingMs(durationMs);
        pausedRemainingMsRef.current = null;
        startCountdownRef.current?.(durationMs, nextRunId);
      } else {
        const ordered = [...recordsRef.current].sort(
          (a, b) => a.questionIndex - b.questionIndex
        );
        onComplete(ordered);
      }
    },
    [clearAllTimers, onComplete, questions.length]
  );

  const startCountdown = useCallback(
    (durationMs: number, runId: number) => {
      clearAllTimers();
      const clampedDuration = Math.max(0, durationMs);
      deadlineRef.current = Date.now() + clampedDuration;
      setRemainingMs(clampedDuration);

      countdownIntervalRef.current = setInterval(() => {
        if (questionRunIdRef.current !== runId) {
          clearAllTimers();
          return;
        }
        const rem = Math.max(0, deadlineRef.current - Date.now());
        setRemainingMs(rem);

        if (rem <= 0) {
          if (countdownIntervalRef.current !== null) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          const q = questions[currentIndexRef.current];
          if (!q) return;

          upsertRecord({
            questionId: q.id,
            questionIndex: currentIndexRef.current,
            question: q,
            selectedIndex: null,
            outcome: "skipped",
            needsReview: q.needsReview,
          });
          setSelectedOption(null);
          setLastOutcome("skipped");
          setPhase("feedback");

          advanceTimeoutRef.current = setTimeout(() => {
            advanceFrom(runId);
          }, FEEDBACK_DURATION_MS);
        }
      }, TIMER_TICK_MS);
    },
    [advanceFrom, clearAllTimers, questions, upsertRecord]
  );

  useEffect(() => {
    startCountdownRef.current = startCountdown;
  }, [startCountdown]);

  useEffect(() => {
    const bootTimer = setTimeout(() => {
      questionRunIdRef.current += 1;
      startCountdown(
        secondsPerQuestionRef.current * 1000,
        questionRunIdRef.current
      );
    }, 0);

    return () => {
      clearTimeout(bootTimer);
      questionRunIdRef.current += 1;
      clearAllTimers();
    };
  }, [clearAllTimers, startCountdown]);

  const pauseCurrentTimer = useCallback(() => {
    if (phase !== "answering") return;
    const rem = Math.max(0, deadlineRef.current - Date.now());
    pausedRemainingMsRef.current = rem;
    setRemainingMs(rem);
    clearAllTimers();
  }, [clearAllTimers, phase]);

  const resumeCurrentTimer = useCallback(() => {
    if (phase !== "answering") return;
    const rem =
      pausedRemainingMsRef.current !== null
        ? pausedRemainingMsRef.current
        : secondsPerQuestionRef.current * 1000;
    pausedRemainingMsRef.current = null;
    questionRunIdRef.current += 1;
    startCountdown(rem, questionRunIdRef.current);
  }, [phase, startCountdown]);

  const handleCloseTimeMenu = useCallback(() => {
    if (!showTimeMenu) return;
    setShowTimeMenu(false);
    if (!showExitConfirm && phase === "answering") {
      resumeCurrentTimer();
    }
  }, [phase, resumeCurrentTimer, showExitConfirm, showTimeMenu]);

  useEffect(() => {
    if (!showTimeMenu) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        timeMenuRef.current &&
        !timeMenuRef.current.contains(event.target as Node)
      ) {
        handleCloseTimeMenu();
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseTimeMenu();
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onEscape);
    };
  }, [handleCloseTimeMenu, showTimeMenu]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (phase !== "answering" || showExitConfirm) return;
      const q = questions[currentIndexRef.current];
      if (!q || optionIndex < 0 || optionIndex >= q.options.length) return;

      if (showTimeMenu) {
        setShowTimeMenu(false);
        pausedRemainingMsRef.current = null;
      }

      clearAllTimers();
      questionRunIdRef.current += 1;
      const runId = questionRunIdRef.current;
      const outcome: AnswerOutcome =
        optionIndex === q.answer ? "correct" : "wrong";

      upsertRecord({
        questionId: q.id,
        questionIndex: currentIndexRef.current,
        question: q,
        selectedIndex: optionIndex,
        outcome,
        needsReview: q.needsReview,
      });
      setSelectedOption(optionIndex);
      setLastOutcome(outcome);
      setPhase("feedback");

      advanceTimeoutRef.current = setTimeout(() => {
        advanceFrom(runId);
      }, FEEDBACK_DURATION_MS);
    },
    [
      advanceFrom,
      clearAllTimers,
      phase,
      questions,
      showExitConfirm,
      showTimeMenu,
      upsertRecord,
    ]
  );

  // Phím 1–4 chọn đáp án
  useEffect(() => {
    if (phase !== "answering" || showExitConfirm || showTimeMenu) return;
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
        const q = questions[currentIndexRef.current];
        if (q && keyNum <= q.options.length) {
          event.preventDefault();
          handleSelectOption(keyNum - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSelectOption, phase, questions, showExitConfirm, showTimeMenu]);

  const handleApplySeconds = (nextSeconds: number) => {
    const clamped = clampTimedSeconds(nextSeconds);
    secondsPerQuestionRef.current = clamped;
    setSecondsPerQuestion(clamped);
    setCustomSecondsInput(String(clamped));
    onSecondsChange(clamped);
    setShowTimeMenu(false);
    pausedRemainingMsRef.current = null;

    if (phase === "answering" && !showExitConfirm) {
      questionRunIdRef.current += 1;
      startCountdown(clamped * 1000, questionRunIdRef.current);
    }
  };

  const handleToggleTimeMenu = () => {
    if (phase !== "answering") return;
    if (showTimeMenu) {
      handleCloseTimeMenu();
      return;
    }
    setShowExitConfirm(false);
    setCustomSecondsInput(String(secondsPerQuestion));
    pauseCurrentTimer();
    setShowTimeMenu(true);
  };

  const handleRequestExit = () => {
    if (showExitConfirm) {
      setShowExitConfirm(false);
      if (phase === "answering") {
        resumeCurrentTimer();
      } else {
        const runId = questionRunIdRef.current;
        advanceTimeoutRef.current = setTimeout(() => {
          advanceFrom(runId);
        }, FEEDBACK_DURATION_MS);
      }
      return;
    }
    setShowTimeMenu(false);
    if (phase === "answering") {
      pauseCurrentTimer();
    } else {
      clearAllTimers();
      questionRunIdRef.current += 1;
    }
    setShowExitConfirm(true);
  };

  const handleFinishEarly = () => {
    clearAllTimers();
    questionRunIdRef.current += 1;
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!recordsRef.current.some((r) => r.questionId === q.id)) {
        upsertRecord({
          questionId: q.id,
          questionIndex: i,
          question: q,
          selectedIndex: null,
          outcome: "skipped",
          needsReview: q.needsReview,
        });
      }
    }
    const ordered = [...recordsRef.current].sort(
      (a, b) => a.questionIndex - b.questionIndex
    );
    onComplete(ordered);
  };

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const totalMs = Math.max(1000, secondsPerQuestion * 1000);
  const remainingSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const progressPercent = Math.min(
    100,
    Math.max(0, (Math.max(0, remainingMs) / totalMs) * 100)
  );
  const isCritical = phase === "answering" && remainingSeconds <= 5;
  const isLocked = phase === "feedback" || showExitConfirm;

  return (
    <main className="min-h-screen w-full flex flex-col items-center px-4 sm:px-6 pb-8">
      <div className="w-full max-w-[680px]">
        <header className="relative flex items-center justify-between gap-2 sm:gap-3 pt-4 pb-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[var(--muted)] truncate">
              Quiz có bấm giờ · {setTitle}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <div className="text-sm font-medium text-[var(--muted)] tabular-nums shrink-0">
                Câu{" "}
                <span className="text-[var(--foreground)] font-semibold">
                  {currentIndex + 1}
                </span>{" "}
                / {questions.length}
              </div>
              <NeedsReviewBadge needsReview={currentQuestion.needsReview} />
            </div>
          </div>

          <div className="relative shrink-0" ref={timeMenuRef}>
            <button
              type="button"
              disabled={phase === "feedback"}
              onClick={handleToggleTimeMenu}
              aria-expanded={showTimeMenu}
              aria-haspopup="dialog"
              aria-label={`Thời gian còn lại ${remainingSeconds} giây. Nhấn để chỉnh thời gian mỗi câu.`}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border text-sm font-semibold tabular-nums transition-colors duration-150 disabled:opacity-60 disabled:cursor-default cursor-pointer ${
                isCritical
                  ? "border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-[var(--timer-critical)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{remainingSeconds}s</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--muted)] transition-transform duration-150 ${
                  showTimeMenu ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {showTimeMenu && (
              <div
                role="dialog"
                aria-label="Chỉnh thời gian mỗi câu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-30 w-[264px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-[0_8px_24px_-4px_rgba(24,24,27,0.12)]"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)] mb-3">
                  <SlidersHorizontal
                    className="w-4 h-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <span>Thời gian mỗi câu</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  {TIME_PRESETS.map((preset) => {
                    const active = preset === secondsPerQuestion;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleApplySeconds(preset)}
                        className={`h-9 rounded-lg border text-sm font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                        }`}
                      >
                        {preset}s
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const parsed = Number.parseInt(customSecondsInput, 10);
                    handleApplySeconds(
                      Number.isNaN(parsed) ? secondsPerQuestion : parsed
                    );
                  }}
                  className="flex items-center gap-2 pt-3 border-t border-[var(--border)]"
                >
                  <label htmlFor="quiz-custom-seconds" className="sr-only">
                    Số giây tùy chỉnh
                  </label>
                  <input
                    id="quiz-custom-seconds"
                    type="number"
                    min={MIN_TIMED_SECONDS}
                    max={MAX_TIMED_SECONDS}
                    step={1}
                    value={customSecondsInput}
                    onChange={(event) =>
                      setCustomSecondsInput(event.target.value)
                    }
                    className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--foreground)] tabular-nums"
                  />
                  <span className="text-xs text-[var(--muted)] shrink-0">
                    giây
                  </span>
                  <button
                    type="submit"
                    className="h-9 px-3 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors duration-150 shrink-0 cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </form>
                <p className="mt-2 text-xs text-[var(--muted)] tabular-nums">
                  Từ {MIN_TIMED_SECONDS} đến {MAX_TIMED_SECONDS} giây. Áp dụng
                  sẽ đếm lại câu hiện tại.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRequestExit}
            className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Thoát</span>
          </button>
        </header>

        {/* Thanh đếm giờ mảnh, đổi màu ở 5 giây cuối, không nhấp nháy */}
        <div
          className="h-1 w-full rounded-full bg-[var(--border)] overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={secondsPerQuestion}
          aria-valuenow={remainingSeconds}
          aria-label="Thanh thời gian câu hiện tại"
        >
          <div
            className={`h-full rounded-full transition-[background-color] duration-150 ${
              isCritical ? "bg-[var(--timer-critical)]" : "bg-[var(--accent)]"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Thanh xác nhận thoát inline */}
        {showExitConfirm && (
          <div
            role="region"
            aria-label="Xác nhận thoát bài làm"
            className="mt-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p className="text-sm text-[var(--foreground)] leading-[1.5]">
              Đã tạm dừng đếm giờ. Chọn kết thúc để chấm các câu đã làm hoặc
              quay về trang chọn bài.
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRequestExit}
                className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
              >
                Tiếp tục
              </button>
              <button
                type="button"
                onClick={handleFinishEarly}
                className="h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] text-sm font-medium hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                Kết thúc bài
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllTimers();
                  onExitToHome();
                }}
                className="h-9 px-3 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                Về trang chọn
              </button>
            </div>
          </div>
        )}

        <section className="mt-6 sm:mt-10" aria-live="off">
          <h1 className="text-[19px] sm:text-[22px] font-semibold leading-[1.48] tracking-[-0.01em] text-[var(--foreground)] max-w-[65ch] text-balance">
            {currentQuestion.question}
          </h1>

          <div
            className="mt-6 flex flex-col gap-3"
            role="group"
            aria-label="Các lựa chọn đáp án"
          >
            {currentQuestion.options.map((optionText, index) => {
              const isSelected = selectedOption === index;
              const isCorrectOption = index === currentQuestion.answer;
              const showFeedback = phase === "feedback";

              let optionStyle =
                "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]";
              let keycapStyle =
                "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--muted)]";
              let statusKind: "none" | "correct" | "wrong" | "reveal-correct" =
                "none";

              if (showFeedback) {
                if (isSelected && isCorrectOption) {
                  optionStyle =
                    "border-[var(--correct)] bg-[var(--correct-bg)] text-[var(--foreground)]";
                  keycapStyle =
                    "border-[var(--correct)] bg-[var(--correct)] text-white";
                  statusKind = "correct";
                } else if (isSelected && !isCorrectOption) {
                  optionStyle =
                    "border-[var(--wrong)] bg-[var(--wrong-bg)] text-[var(--foreground)]";
                  keycapStyle =
                    "border-[var(--wrong)] bg-[var(--wrong)] text-white";
                  statusKind = "wrong";
                } else if (isCorrectOption) {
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
                  key={`${currentQuestion.id}-opt-${index}`}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(index)}
                  className={`w-full min-h-[60px] px-4 py-3 rounded-xl border text-left flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3.5 transition-colors duration-150 ${
                    isLocked
                      ? "cursor-default"
                      : "cursor-pointer active:scale-[0.995]"
                  } ${optionStyle}`}
                >
                  <span className="flex items-start sm:items-center gap-3 w-full sm:flex-1 min-w-0">
                    <span
                      className={`w-7 h-7 shrink-0 rounded-lg border flex items-center justify-center text-sm font-semibold tabular-nums mt-0.5 sm:mt-0 transition-colors duration-150 ${keycapStyle}`}
                      aria-hidden="true"
                    >
                      {index + 1}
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

          <div className="mt-5 min-h-[52px] flex items-center" aria-live="polite">
            {phase === "answering" ? (
              <p className="text-sm text-[var(--muted)]">
                Chọn đáp án bằng chuột, chạm hoặc nhấn phím{" "}
                <span className="font-semibold text-[var(--foreground)] tabular-nums">
                  1–{currentQuestion.options.length}
                </span>
                .
              </p>
            ) : lastOutcome === "correct" ? (
              <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--correct-border)] bg-[var(--correct-bg)] text-sm font-medium text-[var(--correct)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chính xác — tự chuyển câu sau 1,5 giây.</span>
              </div>
            ) : lastOutcome === "wrong" ? (
              <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-sm font-medium text-[var(--wrong)]">
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Chưa đúng — Đáp án đúng là lựa chọn{" "}
                  <strong className="tabular-nums">
                    {currentQuestion.answer + 1}
                  </strong>
                  .
                </span>
              </div>
            ) : (
              <div className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] text-sm font-medium text-[var(--warning)]">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Hết giờ (tính là bỏ trống) — Đáp án đúng là lựa chọn{" "}
                  <strong className="tabular-nums">
                    {currentQuestion.answer + 1}
                  </strong>
                  .
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
