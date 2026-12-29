export const DEFAULT_TIMED_SECONDS = 30;
export const MIN_TIMED_SECONDS = 5;
export const MAX_TIMED_SECONDS = 180;

export const MIN_EXAM_MINUTES = 1;
export const MAX_EXAM_MINUTES = 240;

const STORAGE_KEY = "cnxhkh_study_v2";

interface StoredStudyState {
  wrongIds: string[];
  timedSeconds: number;
}

export function clampTimedSeconds(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TIMED_SECONDS;
  return Math.min(
    MAX_TIMED_SECONDS,
    Math.max(MIN_TIMED_SECONDS, Math.round(value))
  );
}

export function clampExamMinutes(value: number): number {
  if (!Number.isFinite(value)) return MIN_EXAM_MINUTES;
  return Math.min(
    MAX_EXAM_MINUTES,
    Math.max(MIN_EXAM_MINUTES, Math.round(value))
  );
}

function readStorage(): StoredStudyState {
  if (typeof window === "undefined") {
    return { wrongIds: [], timedSeconds: DEFAULT_TIMED_SECONDS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { wrongIds: [], timedSeconds: DEFAULT_TIMED_SECONDS };
    }
    const parsed = JSON.parse(raw) as Partial<StoredStudyState>;
    const wrongIds = Array.isArray(parsed.wrongIds)
      ? Array.from(
          new Set(
            parsed.wrongIds.filter(
              (id): id is string => typeof id === "string" && id.trim().length > 0
            )
          )
        )
      : [];
    const timedSeconds =
      typeof parsed.timedSeconds === "number"
        ? clampTimedSeconds(parsed.timedSeconds)
        : DEFAULT_TIMED_SECONDS;
    return { wrongIds, timedSeconds };
  } catch {
    return { wrongIds: [], timedSeconds: DEFAULT_TIMED_SECONDS };
  }
}

function writeStorage(state: StoredStudyState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage hoặc đầy bộ nhớ
  }
}

export function loadWrongIds(): string[] {
  return readStorage().wrongIds;
}

export function addWrongIds(ids: string[]): string[] {
  const current = readStorage();
  const nextSet = new Set(current.wrongIds);
  for (const id of ids) {
    if (typeof id === "string" && id.trim().length > 0) {
      nextSet.add(id);
    }
  }
  const nextIds = Array.from(nextSet);
  writeStorage({ ...current, wrongIds: nextIds });
  return nextIds;
}

export function removeWrongId(id: string): string[] {
  const current = readStorage();
  const nextIds = current.wrongIds.filter((item) => item !== id);
  writeStorage({ ...current, wrongIds: nextIds });
  return nextIds;
}

export function loadTimedSeconds(): number {
  return readStorage().timedSeconds;
}

export function saveTimedSeconds(seconds: number): number {
  const clamped = clampTimedSeconds(seconds);
  const current = readStorage();
  writeStorage({ ...current, timedSeconds: clamped });
  return clamped;
}
