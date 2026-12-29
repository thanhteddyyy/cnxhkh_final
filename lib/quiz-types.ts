export type SetGroup = "chapter" | "exam" | "bank";

export type PracticeMode = "exam" | "timed" | "untimed";

export type UntimedLayout = "single" | "all";

export type ChapterCountOption = 10 | 20 | 40 | "all";

export type AnswerOutcome = "correct" | "wrong" | "skipped";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
  needsReview: boolean;
  chapter: number | null;
  set: string;
}

export interface QuestionSet {
  id: string;
  group: SetGroup;
  title: string;
  shortLabel: string;
  chapter: number | null;
  questions: QuizQuestion[];
  skippedInvalidCount: number;
}

export interface QuestionAttemptRecord {
  questionId: string;
  questionIndex: number;
  question: QuizQuestion;
  selectedIndex: number | null;
  outcome: AnswerOutcome;
  needsReview: boolean;
}

export interface SessionConfig {
  setId: string;
  setTitle: string;
  group: SetGroup;
  mode: PracticeMode;
  untimedLayout: UntimedLayout;
  chapterCount: ChapterCountOption;
  timedSeconds: number;
  examMinutes: number;
}

export const MODE_LABELS: Record<PracticeMode, string> = {
  exam: "Thi",
  timed: "Quiz có bấm giờ",
  untimed: "Quiz không bấm giờ",
};
