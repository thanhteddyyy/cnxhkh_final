import { QuizApp } from "@/components/QuizApp";
import { loadAllQuestionSets } from "@/lib/questions";

export default function Home() {
  const { chapterSets, examSets, bankSets } = loadAllQuestionSets();
  return (
    <QuizApp
      chapterSets={chapterSets}
      examSets={examSets}
      bankSets={bankSets}
    />
  );
}
