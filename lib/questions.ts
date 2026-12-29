import chuong1Raw from "@/data/chapters/chuong-1.json";
import chuong2Raw from "@/data/chapters/chuong-2.json";
import chuong3Raw from "@/data/chapters/chuong-3.json";
import chuong4Raw from "@/data/chapters/chuong-4.json";
import chuong5Raw from "@/data/chapters/chuong-5.json";
import chuong6Raw from "@/data/chapters/chuong-6.json";
import chuong7Raw from "@/data/chapters/chuong-7.json";
import tongHopRaw from "@/data/chapters/tong-hop.json";

import hk203Ca13hRaw from "@/data/exams/hk203-ca-13h.json";
import hk203Ca16hRaw from "@/data/exams/hk203-ca-16h.json";
import hk203KiemTraLaiRaw from "@/data/exams/hk203-kiem-tra-lai.json";
import hk211Ca7hRaw from "@/data/exams/hk211-ca-7h.json";
import hk211Ca9hRaw from "@/data/exams/hk211-ca-9h.json";

import nganHang450Raw from "@/data/banks/ngan-hang-450.json";
import tuyenTap150Raw from "@/data/banks/tuyen-tap-150.json";
import tomTatTrongTamRaw from "@/data/banks/tom-tat-trong-tam.json";
import quizKhanhBangRaw from "@/data/banks/quiz-khanh-bang.json";

import type { QuestionSet, QuizQuestion, SetGroup } from "@/lib/quiz-types";

export interface SanitizeResult {
  questions: QuizQuestion[];
  skippedInvalidCount: number;
}

/**
 * Kiểm tra từng câu độc lập:
 * - Bỏ qua câu có answer = null hoặc thiếu/sai trường bắt buộc mà không làm hỏng cả bộ.
 * - Giữ nguyên thứ tự options[] để bảo toàn các câu kiểu "Cả A và B đều đúng".
 * - Giữ lại explanation (nếu có); loại bỏ hoàn toàn sourceFile và sourcePage khỏi dữ liệu đưa ra UI.
 */
export function sanitizeQuestionList(raw: unknown): SanitizeResult {
  if (!Array.isArray(raw)) {
    return { questions: [], skippedInvalidCount: 0 };
  }

  const questions: QuizQuestion[] = [];
  let skippedInvalidCount = 0;

  for (let i = 0; i < raw.length; i += 1) {
    const item: unknown = raw[i];
    if (typeof item !== "object" || item === null) {
      skippedInvalidCount += 1;
      continue;
    }

    const candidate = item as Record<string, unknown>;
    const id = candidate.id;
    const question = candidate.question;
    const options = candidate.options;
    const answer = candidate.answer;

    if (typeof id !== "string" || id.trim().length === 0) {
      skippedInvalidCount += 1;
      continue;
    }
    if (typeof question !== "string" || question.trim().length === 0) {
      skippedInvalidCount += 1;
      continue;
    }
    if (
      !Array.isArray(options) ||
      options.length < 2 ||
      options.length > 4 ||
      !options.every((opt) => typeof opt === "string" && opt.trim().length > 0)
    ) {
      skippedInvalidCount += 1;
      continue;
    }
    if (
      answer === null ||
      typeof answer !== "number" ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= options.length
    ) {
      skippedInvalidCount += 1;
      continue;
    }

    const chapter =
      typeof candidate.chapter === "number" && Number.isFinite(candidate.chapter)
        ? candidate.chapter
        : null;
    const setLabel = typeof candidate.set === "string" ? candidate.set : "";
    const needsReview = candidate.needsReview === true;

    const explanation =
      typeof candidate.explanation === "string" &&
      candidate.explanation.trim().length > 0
        ? candidate.explanation.trim()
        : undefined;

    questions.push({
      id: id.trim(),
      question: question.trim(),
      options: options.map((opt) => opt.trim()),
      answer,
      ...(explanation ? { explanation } : {}),
      needsReview,
      chapter,
      set: setLabel,
    });
  }

  return { questions, skippedInvalidCount };
}

function buildSet(
  id: string,
  group: SetGroup,
  title: string,
  shortLabel: string,
  chapter: number | null,
  raw: unknown
): QuestionSet {
  const { questions, skippedInvalidCount } = sanitizeQuestionList(raw);
  return {
    id,
    group,
    title,
    shortLabel,
    chapter,
    questions,
    skippedInvalidCount,
  };
}

export function loadAllQuestionSets(): {
  chapterSets: QuestionSet[];
  examSets: QuestionSet[];
  bankSets: QuestionSet[];
} {
  const chapterSets: QuestionSet[] = [
    buildSet(
      "chuong-1",
      "chapter",
      "Chương 1: Nhập môn Chủ nghĩa xã hội khoa học",
      "Chương 1",
      1,
      chuong1Raw
    ),
    buildSet(
      "chuong-2",
      "chapter",
      "Chương 2: Sứ mệnh lịch sử của giai cấp công nhân",
      "Chương 2",
      2,
      chuong2Raw
    ),
    buildSet(
      "chuong-3",
      "chapter",
      "Chương 3: Chủ nghĩa xã hội và thời kỳ quá độ lên chủ nghĩa xã hội",
      "Chương 3",
      3,
      chuong3Raw
    ),
    buildSet(
      "chuong-4",
      "chapter",
      "Chương 4: Dân chủ xã hội chủ nghĩa và Nhà nước xã hội chủ nghĩa",
      "Chương 4",
      4,
      chuong4Raw
    ),
    buildSet(
      "chuong-5",
      "chapter",
      "Chương 5: Cơ cấu xã hội - giai cấp và liên minh giai cấp, tầng lớp",
      "Chương 5",
      5,
      chuong5Raw
    ),
    buildSet(
      "chuong-6",
      "chapter",
      "Chương 6: Vấn đề dân tộc và tôn giáo",
      "Chương 6",
      6,
      chuong6Raw
    ),
    buildSet(
      "chuong-7",
      "chapter",
      "Chương 7: Vấn đề gia đình",
      "Chương 7",
      7,
      chuong7Raw
    ),
    buildSet(
      "tong-hop",
      "chapter",
      "Tổng hợp",
      "Tổng hợp",
      null,
      tongHopRaw
    ),
  ];

  const examSets: QuestionSet[] = [
    buildSet("hk203-ca-13h", "exam", "HK203 ca 13h", "HK203 ca 13h", null, hk203Ca13hRaw),
    buildSet("hk203-ca-16h", "exam", "HK203 ca 16h", "HK203 ca 16h", null, hk203Ca16hRaw),
    buildSet(
      "hk203-kiem-tra-lai",
      "exam",
      "HK203 kiểm tra lại",
      "HK203 KTL",
      null,
      hk203KiemTraLaiRaw
    ),
    buildSet("hk211-ca-7h", "exam", "HK211 ca 7h", "HK211 ca 7h", null, hk211Ca7hRaw),
    buildSet("hk211-ca-9h", "exam", "HK211 ca 9h", "HK211 ca 9h", null, hk211Ca9hRaw),
  ];

  const bankSets: QuestionSet[] = [
    buildSet(
      "ngan-hang-450",
      "bank",
      "Ngân hàng 450 câu (2024)",
      "Ngân hàng 450 câu",
      null,
      nganHang450Raw
    ),
    buildSet(
      "tuyen-tap-150",
      "bank",
      "Tuyển tập 150 câu ngân hàng đề",
      "Tuyển tập 150 câu",
      null,
      tuyenTap150Raw
    ),
    buildSet(
      "tom-tat-trong-tam",
      "bank",
      "Tóm tắt trọng tâm & lưu ý tránh bẫy",
      "Tóm tắt trọng tâm",
      null,
      tomTatTrongTamRaw
    ),
    buildSet(
      "quiz-khanh-bang",
      "bank",
      "Quiz Khánh Băng",
      "Quiz Khánh Băng",
      null,
      quizKhanhBangRaw
    ),
  ];

  return { chapterSets, examSets, bankSets };
}

/**
 * Lấy ngẫu nhiên câu hỏi (chỉ xáo thứ tự câu hỏi, KHÔNG đảo thứ tự đáp án).
 */
export function pickRandomQuestions(
  questions: QuizQuestion[],
  count: number | "all"
): QuizQuestion[] {
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  if (count === "all" || count >= pool.length) {
    return pool;
  }
  return pool.slice(0, Math.max(0, count));
}
