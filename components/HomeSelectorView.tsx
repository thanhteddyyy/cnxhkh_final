"use client";

import { useMemo } from "react";
import {
  BookOpen,
  Check,
  Clock,
  FileText,
  Infinity as InfinityIcon,
  Library,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import type {
  ChapterCountOption,
  PracticeMode,
  QuestionSet,
  UntimedLayout,
} from "@/lib/quiz-types";
import {
  MAX_EXAM_MINUTES,
  MAX_TIMED_SECONDS,
  MIN_EXAM_MINUTES,
  MIN_TIMED_SECONDS,
  clampExamMinutes,
  clampTimedSeconds,
} from "@/lib/storage";

const TIMED_PRESETS = [15, 30, 45, 60];
const CHAPTER_COUNT_PRESETS: Array<10 | 20 | 40> = [10, 20, 40];

interface HomeSelectorViewProps {
  chapterSets: QuestionSet[];
  examSets: QuestionSet[];
  bankSets: QuestionSet[];
  wrongIds: string[];
  selectedSetId: string;
  chapterCount: ChapterCountOption;
  mode: PracticeMode;
  untimedLayout: UntimedLayout;
  timedSeconds: number;
  examMinutes: number;
  onSelectSet: (set: QuestionSet) => void;
  onChangeChapterCount: (count: ChapterCountOption) => void;
  onChangeMode: (mode: PracticeMode) => void;
  onChangeUntimedLayout: (layout: UntimedLayout) => void;
  onChangeTimedSeconds: (seconds: number) => void;
  onChangeExamMinutes: (minutes: number) => void;
  onStart: () => void;
  onStartWrongAll: () => void;
  onStartWrongForSet: (set: QuestionSet) => void;
}

export function HomeSelectorView({
  chapterSets,
  examSets,
  bankSets,
  wrongIds,
  selectedSetId,
  chapterCount,
  mode,
  untimedLayout,
  timedSeconds,
  examMinutes,
  onSelectSet,
  onChangeChapterCount,
  onChangeMode,
  onChangeUntimedLayout,
  onChangeTimedSeconds,
  onChangeExamMinutes,
  onStart,
  onStartWrongAll,
  onStartWrongForSet,
}: HomeSelectorViewProps) {
  const wrongIdSet = useMemo(() => new Set(wrongIds), [wrongIds]);

  const allSets = useMemo(
    () => [...chapterSets, ...examSets, ...bankSets],
    [chapterSets, examSets, bankSets]
  );

  const selectedSet = useMemo(
    () =>
      allSets.find((s) => s.id === selectedSetId) ??
      chapterSets[0] ??
      examSets[0] ??
      bankSets[0] ??
      null,
    [allSets, chapterSets, examSets, bankSets, selectedSetId]
  );

  const totalQuestionsAcrossChapters = useMemo(
    () => chapterSets.reduce((acc, s) => acc + s.questions.length, 0),
    [chapterSets]
  );

  // Đếm tổng số câu sai duy nhất thực sự còn tồn tại trong dữ liệu hiện có
  const totalUniqueWrongCount = useMemo(() => {
    const validIds = new Set<string>();
    for (const s of allSets) {
      for (const q of s.questions) {
        if (wrongIdSet.has(q.id)) {
          validIds.add(q.id);
        }
      }
    }
    return validIds.size;
  }, [allSets, wrongIdSet]);

  const countWrongInSet = (set: QuestionSet): number => {
    let count = 0;
    for (const q of set.questions) {
      if (wrongIdSet.has(q.id)) count += 1;
    }
    return count;
  };

  const availableChapterCounts = useMemo(() => {
    if (!selectedSet || selectedSet.group === "exam") return [];
    return CHAPTER_COUNT_PRESETS.filter((n) => n < selectedSet.questions.length);
  }, [selectedSet]);

  const effectiveCount = useMemo(() => {
    if (!selectedSet) return 0;
    if (selectedSet.group === "exam") return selectedSet.questions.length;
    if (chapterCount === "all" || chapterCount >= selectedSet.questions.length) {
      return selectedSet.questions.length;
    }
    return chapterCount;
  }, [selectedSet, chapterCount]);

  const renderSetRow = (set: QuestionSet) => {
    const isSelected = selectedSet?.id === set.id;
    const wrongCount = countWrongInSet(set);
    const total = set.questions.length;

    return (
      <li key={set.id} className="group">
        <div
          role="button"
          tabIndex={0}
          aria-pressed={isSelected}
          onClick={() => onSelectSet(set)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelectSet(set);
            }
          }}
          className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors duration-150 ${
            isSelected
              ? "bg-[var(--accent-soft)] text-[var(--foreground)]"
              : "bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--foreground)]"
          }`}
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span
              className={`w-5 h-5 mt-0.5 shrink-0 rounded-full border flex items-center justify-center transition-colors duration-150 ${
                isSelected
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border-strong)] bg-[var(--surface)]"
              }`}
              aria-hidden="true"
            >
              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold leading-[1.4] text-[var(--foreground)]">
                {set.title}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--muted)] tabular-nums">
                <span>
                  {total} câu
                  {set.group === "exam" ? " · giữ đúng thứ tự đề" : ""}
                </span>
                {wrongCount > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md border border-[var(--wrong-border)] bg-[var(--wrong-bg)] text-[var(--wrong)] font-medium">
                    {wrongCount} câu sai
                  </span>
                )}
              </div>
            </div>
          </div>

          {wrongCount > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartWrongForSet(set);
              }}
              className="shrink-0 h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-subtle)] transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              Ôn câu sai
            </button>
          )}
        </div>
      </li>
    );
  };

  const canStart = selectedSet !== null && effectiveCount > 0;

  return (
    <main className="min-h-screen w-full px-4 sm:px-6 pt-6 sm:pt-10 pb-28 lg:pb-12">
      <div className="w-full max-w-[1040px] mx-auto">
        {/* Header ngắn gọn, vào thẳng việc học */}
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[var(--border)]">
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-bold leading-[1.25] tracking-[-0.02em] text-[var(--foreground)]">
              Ôn thi Chủ nghĩa xã hội khoa học
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted)] tabular-nums">
              {totalQuestionsAcrossChapters} câu theo chương · {examSets.length}{" "}
              đề kiểm tra · {bankSets.length} ngân hàng câu hỏi
              {totalUniqueWrongCount > 0
                ? ` · ${totalUniqueWrongCount} câu sai đang lưu`
                : ""}
            </p>
          </div>

          {totalUniqueWrongCount > 0 && (
            <button
              type="button"
              onClick={onStartWrongAll}
              className="self-start sm:self-auto h-10 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--foreground)] inline-flex items-center gap-2 hover:bg-[var(--surface-subtle)] transition-colors duration-150 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                Làm lại câu sai ({totalUniqueWrongCount})
              </span>
            </button>
          )}
        </header>

        {/* Bố cục 2 cột trên desktop, 1 cột sạch trên 375px */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-8 items-start">
          {/* Cột trái: 2 nhóm bộ câu hỏi */}
          <div className="flex flex-col gap-6 min-w-0 order-2 lg:order-1">
            {/* Nhóm 1: Ôn theo chương */}
            <section aria-labelledby="heading-chapters">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen
                  className="w-4 h-4 text-[var(--accent)] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="heading-chapters"
                  className="text-base font-semibold text-[var(--foreground)]"
                >
                  Ôn theo chương
                </h2>
                <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
                  ({chapterSets.length} bộ)
                </span>
              </div>

              {chapterSets.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--muted)]">
                  Chưa có bộ câu hỏi theo chương.
                </div>
              ) : (
                <ul className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] divide-y divide-[var(--border)] overflow-hidden">
                  {chapterSets.map(renderSetRow)}
                </ul>
              )}
            </section>

            {/* Nhóm 2: Đề kiểm tra */}
            <section aria-labelledby="heading-exams">
              <div className="flex items-center gap-2 mb-3">
                <FileText
                  className="w-4 h-4 text-[var(--accent)] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="heading-exams"
                  className="text-base font-semibold text-[var(--foreground)]"
                >
                  Đề kiểm tra
                </h2>
                <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
                  ({examSets.length} đề)
                </span>
              </div>

              {examSets.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--muted)]">
                  Chưa có đề kiểm tra nào.
                </div>
              ) : (
                <ul className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] divide-y divide-[var(--border)] overflow-hidden">
                  {examSets.map(renderSetRow)}
                </ul>
              )}
            </section>

            {/* Nhóm 3: Ngân hàng câu hỏi */}
            <section aria-labelledby="heading-banks">
              <div className="flex items-center gap-2 mb-3">
                <Library
                  className="w-4 h-4 text-[var(--accent)] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="heading-banks"
                  className="text-base font-semibold text-[var(--foreground)]"
                >
                  Ngân hàng câu hỏi
                </h2>
                <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
                  ({bankSets.length} bộ)
                </span>
              </div>

              {bankSets.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--muted)]">
                  Chưa có ngân hàng câu hỏi nào.
                </div>
              ) : (
                <ul className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] divide-y divide-[var(--border)] overflow-hidden">
                  {bankSets.map(renderSetRow)}
                </ul>
              )}
            </section>
          </div>

          {/* Cột phải: Thiết lập bài làm */}
          <aside
            aria-label="Thiết lập bài làm"
            className="order-1 lg:order-2 lg:sticky lg:top-6 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5"
          >
            <div className="pb-4 border-b border-[var(--border)]">
              <div className="text-xs font-medium text-[var(--muted)]">
                {selectedSet?.group === "exam"
                  ? "Đề kiểm tra đã chọn"
                  : selectedSet?.group === "bank"
                  ? "Ngân hàng câu hỏi đã chọn"
                  : "Bộ theo chương đã chọn"}
              </div>
              <div className="mt-1 text-base font-semibold leading-[1.4] text-[var(--foreground)]">
                {selectedSet ? selectedSet.title : "Chưa chọn bộ câu hỏi"}
              </div>
              {selectedSet && (
                <div className="mt-1 text-xs text-[var(--muted)] tabular-nums">
                  {selectedSet.group === "exam"
                    ? `Đủ ${selectedSet.questions.length} câu, giữ đúng thứ tự đề gốc.`
                    : selectedSet.group === "bank"
                    ? `${selectedSet.questions.length} câu có sẵn · chọn 10/20/40 lấy ngẫu nhiên hoặc làm tất cả theo thứ tự, giữ nguyên thứ tự đáp án.`
                    : `${selectedSet.questions.length} câu có sẵn · lấy ngẫu nhiên câu hỏi, giữ nguyên thứ tự đáp án.`}
                </div>
              )}
            </div>

            {/* Chọn số câu (hiện với Ôn theo chương và Ngân hàng câu hỏi) */}
            {selectedSet && selectedSet.group !== "exam" && (
              <div className="py-4 border-b border-[var(--border)]">
                <div className="text-sm font-semibold text-[var(--foreground)] mb-2.5">
                  Số câu luyện tập
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableChapterCounts.map((num) => {
                    const active = chapterCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => onChangeChapterCount(num)}
                        aria-pressed={active}
                        className={`h-9 px-3.5 rounded-lg border text-sm font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                        }`}
                      >
                        {num} câu
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onChangeChapterCount("all")}
                    aria-pressed={
                      chapterCount === "all" ||
                      chapterCount >= selectedSet.questions.length
                    }
                    className={`h-9 px-3.5 rounded-lg border text-sm font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                      chapterCount === "all" ||
                      chapterCount >= selectedSet.questions.length
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    Tất cả ({selectedSet.questions.length})
                  </button>
                </div>
              </div>
            )}

            {/* Chọn chế độ làm bài */}
            <div className="py-4">
              <div className="text-sm font-semibold text-[var(--foreground)] mb-2.5">
                Chế độ làm bài
              </div>

              <div className="flex flex-col gap-2" role="radiogroup" aria-label="Chế độ làm bài">
                {/* 1. Thi */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "exam"}
                  onClick={() => onChangeMode("exam")}
                  className={`w-full px-3.5 py-3 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                    mode === "exam"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                    <Clock
                      className={`w-4 h-4 shrink-0 ${
                        mode === "exam"
                          ? "text-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Thi</span>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-[var(--muted)] leading-[1.45]">
                    Đếm giờ cả bài, chuyển câu và đổi đáp án tự do, chấm một lần khi nộp.
                  </p>
                </button>

                {mode === "exam" && (
                  <div className="ml-2 pl-4 pr-2 py-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="exam-minutes"
                      className="text-xs font-medium text-[var(--muted)]"
                    >
                      Thời gian cả bài
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="exam-minutes"
                        type="number"
                        min={MIN_EXAM_MINUTES}
                        max={MAX_EXAM_MINUTES}
                        step={1}
                        value={examMinutes}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          if (!Number.isNaN(parsed)) {
                            onChangeExamMinutes(clampExamMinutes(parsed));
                          }
                        }}
                        className="w-16 h-8 px-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] tabular-nums text-right"
                      />
                      <span className="text-xs text-[var(--muted)]">phút</span>
                    </div>
                  </div>
                )}

                {/* 2. Quiz có bấm giờ */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "timed"}
                  onClick={() => onChangeMode("timed")}
                  className={`w-full px-3.5 py-3 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                    mode === "timed"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                    <Timer
                      className={`w-4 h-4 shrink-0 ${
                        mode === "timed"
                          ? "text-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Quiz có bấm giờ</span>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-[var(--muted)] leading-[1.45]">
                    Từng câu một, hiện đúng/sai 1,5 giây rồi tự sang câu kế.
                  </p>
                </button>

                {mode === "timed" && (
                  <div className="ml-2 pl-4 pr-1 py-2 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {TIMED_PRESETS.map((sec) => {
                        const active = timedSeconds === sec;
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => onChangeTimedSeconds(sec)}
                            className={`h-8 px-2.5 rounded-lg border text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                              active
                                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                                : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                            }`}
                          >
                            {sec}s
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="timed-seconds"
                        className="text-xs font-medium text-[var(--muted)]"
                      >
                        Tùy chỉnh mỗi câu
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="timed-seconds"
                          type="number"
                          min={MIN_TIMED_SECONDS}
                          max={MAX_TIMED_SECONDS}
                          step={1}
                          value={timedSeconds}
                          onChange={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (!Number.isNaN(parsed)) {
                              onChangeTimedSeconds(clampTimedSeconds(parsed));
                            }
                          }}
                          className="w-16 h-8 px-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--foreground)] tabular-nums text-right"
                        />
                        <span className="text-xs text-[var(--muted)]">giây</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Quiz không bấm giờ */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "untimed"}
                  onClick={() => onChangeMode("untimed")}
                  className={`w-full px-3.5 py-3 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                    mode === "untimed"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                    <InfinityIcon
                      className={`w-4 h-4 shrink-0 ${
                        mode === "untimed"
                          ? "text-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>Quiz không bấm giờ</span>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-[var(--muted)] leading-[1.45]">
                    Chọn đáp án là hiện đúng/sai ngay, thoải mái không áp lực thời gian.
                  </p>
                </button>

                {mode === "untimed" && (
                  <div className="ml-2 pl-4 pr-1 py-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeUntimedLayout("single")}
                      aria-pressed={untimedLayout === "single"}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                        untimedLayout === "single"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                      }`}
                    >
                      Từng câu
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeUntimedLayout("all")}
                      aria-pressed={untimedLayout === "all"}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                        untimedLayout === "all"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                      }`}
                    >
                      Xem toàn bộ
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Nút hành động chính */}
            <button
              type="button"
              disabled={!canStart}
              onClick={onStart}
              className="w-full h-12 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {canStart ? `Bắt đầu làm bài (${effectiveCount} câu)` : "Không có câu hỏi hợp lệ"}
              </span>
            </button>
          </aside>
        </div>
      </div>

      {/* Thanh hành động cố định dưới cùng trên mobile (375px) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium text-[var(--foreground)] truncate">
            {selectedSet ? selectedSet.shortLabel : "Chưa chọn"}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {effectiveCount} câu ·{" "}
            {mode === "exam"
              ? `Thi ${examMinutes}p`
              : mode === "timed"
              ? `Quiz ${timedSeconds}s/câu`
              : untimedLayout === "single"
              ? "Từng câu"
              : "Xem toàn bộ"}
          </div>
        </div>
        <button
          type="button"
          disabled={!canStart}
          onClick={onStart}
          className="h-11 px-5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--accent-hover)] disabled:opacity-45 shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Bắt đầu</span>
        </button>
      </div>
    </main>
  );
}
