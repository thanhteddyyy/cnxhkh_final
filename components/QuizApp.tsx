"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { pickRandomQuestions } from "@/lib/questions";
import {
  MODE_LABELS,
  type ChapterCountOption,
  type PracticeMode,
  type QuestionAttemptRecord,
  type QuestionSet,
  type QuizQuestion,
  type UntimedLayout,
} from "@/lib/quiz-types";
import {
  DEFAULT_TIMED_SECONDS,
  addWrongIds,
  clampExamMinutes,
  loadTimedSeconds,
  loadWrongIds,
  removeWrongId,
  saveTimedSeconds,
} from "@/lib/storage";
import { HomeSelectorView } from "@/components/HomeSelectorView";
import { ExamModeView } from "@/components/ExamModeView";
import { QuizPlayView } from "@/components/QuizPlayView";
import { UntimedQuizView } from "@/components/UntimedQuizView";
import { QuizResultView } from "@/components/QuizResultView";
import { WrongPracticeView } from "@/components/WrongPracticeView";

type AppScreen =
  | "home"
  | "exam"
  | "timed"
  | "untimed"
  | "result"
  | "wrong-practice";

interface QuizAppProps {
  chapterSets: QuestionSet[];
  examSets: QuestionSet[];
  bankSets: QuestionSet[];
}

export function QuizApp({ chapterSets, examSets, bankSets }: QuizAppProps) {
  const allSets = useMemo(
    () => [...chapterSets, ...examSets, ...bankSets],
    [chapterSets, examSets, bankSets]
  );

  // Bản đồ id -> QuizQuestion (khử trùng theo id khi gom toàn bộ câu sai)
  const questionById = useMemo(() => {
    const map = new Map<string, QuizQuestion>();
    for (const s of allSets) {
      for (const q of s.questions) {
        if (!map.has(q.id)) {
          map.set(q.id, q);
        }
      }
    }
    return map;
  }, [allSets]);

  const initialSelected = chapterSets[0] ?? examSets[0] ?? null;
  const initialDefaultMinutes = initialSelected
    ? clampExamMinutes(
        initialSelected.group === "chapter"
          ? Math.min(20, initialSelected.questions.length)
          : initialSelected.questions.length
      )
    : 30;

  const [screen, setScreen] = useState<AppScreen>("home");
  const [selectedSetId, setSelectedSetId] = useState<string>(
    initialSelected ? initialSelected.id : ""
  );
  const [chapterCount, setChapterCount] = useState<ChapterCountOption>(
    initialSelected &&
      initialSelected.group === "chapter" &&
      initialSelected.questions.length > 20
      ? 20
      : "all"
  );
  const [mode, setMode] = useState<PracticeMode>("exam");
  const [untimedLayout, setUntimedLayout] = useState<UntimedLayout>("single");
  const [timedSeconds, setTimedSeconds] = useState<number>(DEFAULT_TIMED_SECONDS);
  const [examMinutes, setExamMinutes] = useState<number>(initialDefaultMinutes);
  const [examMinutesTouched, setExamMinutesTouched] = useState<boolean>(false);

  const [wrongIds, setWrongIds] = useState<string[]>([]);

  // Dữ liệu phiên đang chạy
  const [sessionKey, setSessionKey] = useState(0);
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionMode, setSessionMode] = useState<PracticeMode>("exam");
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [sessionRecords, setSessionRecords] = useState<QuestionAttemptRecord[]>(
    []
  );

  // Dữ liệu lượt "Làm lại câu sai"
  const [wrongPracticeTitle, setWrongPracticeTitle] = useState("");
  const [wrongPracticeQuestions, setWrongPracticeQuestions] = useState<
    QuizQuestion[]
  >([]);
  const [wrongPracticeBackScreen, setWrongPracticeBackScreen] = useState<
    "home" | "result"
  >("home");

  // Nạp dữ liệu đã lưu từ localStorage sau khi hydrate
  useEffect(() => {
    const boot = setTimeout(() => {
      setWrongIds(loadWrongIds());
      setTimedSeconds(loadTimedSeconds());
    }, 0);
    return () => clearTimeout(boot);
  }, []);

  const selectedSet = useMemo(
    () => allSets.find((s) => s.id === selectedSetId) ?? initialSelected,
    [allSets, initialSelected, selectedSetId]
  );

  const getEffectiveCount = (
    set: QuestionSet,
    countOpt: ChapterCountOption
  ): number => {
    if (set.group === "exam") return set.questions.length;
    if (countOpt === "all" || countOpt >= set.questions.length) {
      return set.questions.length;
    }
    return countOpt;
  };

  const handleSelectSet = (set: QuestionSet) => {
    setSelectedSetId(set.id);
    let nextCount: ChapterCountOption = chapterCount;
    if (
      set.group !== "exam" &&
      chapterCount !== "all" &&
      chapterCount >= set.questions.length
    ) {
      nextCount = "all";
      setChapterCount("all");
    }
    if (!examMinutesTouched) {
      setExamMinutes(clampExamMinutes(getEffectiveCount(set, nextCount)));
    }
  };

  const handleChangeChapterCount = (nextCount: ChapterCountOption) => {
    setChapterCount(nextCount);
    if (selectedSet && !examMinutesTouched) {
      setExamMinutes(clampExamMinutes(getEffectiveCount(selectedSet, nextCount)));
    }
  };

  const handleChangeTimedSeconds = useCallback((seconds: number) => {
    const clamped = saveTimedSeconds(seconds);
    setTimedSeconds(clamped);
  }, []);

  const handleChangeExamMinutes = (minutes: number) => {
    setExamMinutesTouched(true);
    setExamMinutes(clampExamMinutes(minutes));
  };

  const startSessionWithSet = useCallback(
    (set: QuestionSet, targetMode: PracticeMode, countOpt: ChapterCountOption) => {
      const picked =
        set.group === "exam" || (set.group === "bank" && countOpt === "all")
          ? [...set.questions]
          : pickRandomQuestions(set.questions, countOpt);

      if (picked.length === 0) return;

      setSessionKey((k) => k + 1);
      setSessionTitle(set.title);
      setSessionMode(targetMode);
      setSessionQuestions(picked);
      setSessionRecords([]);
      setScreen(targetMode);
    },
    []
  );

  const handleStart = () => {
    if (!selectedSet) return;
    startSessionWithSet(selectedSet, mode, chapterCount);
  };

  const handleRestartSession = () => {
    if (!selectedSet) {
      setScreen("home");
      return;
    }
    startSessionWithSet(selectedSet, sessionMode, chapterCount);
  };

  const handleRecordWrong = useCallback((questionId: string) => {
    const next = addWrongIds([questionId]);
    setWrongIds(next);
  }, []);

  const handleSolvedWrongId = useCallback((questionId: string) => {
    const next = removeWrongId(questionId);
    setWrongIds(next);
  }, []);

  const handleCompleteSession = useCallback((records: QuestionAttemptRecord[]) => {
    const wrongOrSkippedIds = records
      .filter((r) => r.outcome !== "correct")
      .map((r) => r.questionId);
    if (wrongOrSkippedIds.length > 0) {
      const next = addWrongIds(wrongOrSkippedIds);
      setWrongIds(next);
    }
    setSessionRecords(records);
    setScreen("result");
  }, []);

  const handleStartWrongAll = () => {
    const list: QuizQuestion[] = [];
    for (const id of wrongIds) {
      const q = questionById.get(id);
      if (q) list.push(q);
    }
    if (list.length === 0) return;
    setSessionKey((k) => k + 1);
    setWrongPracticeTitle("Làm lại tất cả câu sai");
    setWrongPracticeQuestions(list);
    setWrongPracticeBackScreen("home");
    setScreen("wrong-practice");
  };

  const handleStartWrongForSet = (set: QuestionSet) => {
    const wrongSet = new Set(wrongIds);
    const list = set.questions.filter((q) => wrongSet.has(q.id));
    if (list.length === 0) return;
    setSessionKey((k) => k + 1);
    setWrongPracticeTitle(`Làm lại câu sai · ${set.shortLabel}`);
    setWrongPracticeQuestions(list);
    setWrongPracticeBackScreen("home");
    setScreen("wrong-practice");
  };

  const handleRetryWrongFromResult = () => {
    const list = sessionRecords
      .filter((r) => r.outcome !== "correct")
      .map((r) => r.question);
    if (list.length === 0) return;
    setSessionKey((k) => k + 1);
    setWrongPracticeTitle(`Làm lại câu sai · ${sessionTitle}`);
    setWrongPracticeQuestions(list);
    setWrongPracticeBackScreen("result");
    setScreen("wrong-practice");
  };

  if (screen === "exam") {
    return (
      <ExamModeView
        key={`exam-${sessionKey}`}
        setTitle={sessionTitle}
        questions={sessionQuestions}
        durationMinutes={examMinutes}
        onComplete={handleCompleteSession}
        onExitToHome={() => setScreen("home")}
      />
    );
  }

  if (screen === "timed") {
    return (
      <QuizPlayView
        key={`timed-${sessionKey}`}
        setTitle={sessionTitle}
        questions={sessionQuestions}
        initialSeconds={timedSeconds}
        onSecondsChange={handleChangeTimedSeconds}
        onComplete={handleCompleteSession}
        onExitToHome={() => setScreen("home")}
      />
    );
  }

  if (screen === "untimed") {
    return (
      <UntimedQuizView
        key={`untimed-${sessionKey}`}
        setTitle={sessionTitle}
        questions={sessionQuestions}
        layout={untimedLayout}
        onRecordWrong={handleRecordWrong}
        onComplete={handleCompleteSession}
        onExitToHome={() => setScreen("home")}
      />
    );
  }

  if (screen === "result") {
    return (
      <QuizResultView
        setTitle={sessionTitle}
        modeLabel={MODE_LABELS[sessionMode]}
        totalQuestions={sessionQuestions.length}
        records={sessionRecords}
        onRetryWrong={handleRetryWrongFromResult}
        onRestart={handleRestartSession}
        onBackHome={() => setScreen("home")}
      />
    );
  }

  if (screen === "wrong-practice") {
    return (
      <WrongPracticeView
        key={`wp-${sessionKey}`}
        title={wrongPracticeTitle}
        initialQuestions={wrongPracticeQuestions}
        backLabel={
          wrongPracticeBackScreen === "result" ? "Về kết quả" : "Thoát"
        }
        onSolvedWrongId={handleSolvedWrongId}
        onBack={() => setScreen(wrongPracticeBackScreen)}
        onBackHome={() => setScreen("home")}
      />
    );
  }

  return (
    <HomeSelectorView
      chapterSets={chapterSets}
      examSets={examSets}
      bankSets={bankSets}
      wrongIds={wrongIds}
      selectedSetId={selectedSetId}
      chapterCount={chapterCount}
      mode={mode}
      untimedLayout={untimedLayout}
      timedSeconds={timedSeconds}
      examMinutes={examMinutes}
      onSelectSet={handleSelectSet}
      onChangeChapterCount={handleChangeChapterCount}
      onChangeMode={setMode}
      onChangeUntimedLayout={setUntimedLayout}
      onChangeTimedSeconds={handleChangeTimedSeconds}
      onChangeExamMinutes={handleChangeExamMinutes}
      onStart={handleStart}
      onStartWrongAll={handleStartWrongAll}
      onStartWrongForSet={handleStartWrongForSet}
    />
  );
}
