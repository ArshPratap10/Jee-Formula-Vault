import Dexie, { type Table } from "dexie";
import {
  INORGANIC_SAMPLE_QUESTIONS,
  INORGANIC_SEED_VERSION,
} from "@/lib/inorganicData";
import {
  ORGANIC_SAMPLE_QUESTIONS,
  ORGANIC_SEED_VERSION,
} from "@/lib/organicData";
import {
  PHYSICAL_CHEM_FORMULAS,
  PHYSICAL_CHEM_SEED_VERSION,
} from "@/lib/physicalChemData";
import { SAMPLE_FORMULAS, SAMPLE_SEED_VERSION } from "@/lib/sampleData";
import type {
  ClassLevel,
  ExtractedFormulaDraft,
  FormulaItem,
  InorganicDifficulty,
  InorganicQuestionItem,
  OrganicDifficulty,
  OrganicOption,
  OrganicQuestionItem,
  QuizSessionRecord,
  SheetPageRecord,
  UserStreakMeta,
} from "@/lib/types";

interface MetaEntry {
  key: string;
  value: string;
}

class JeeFormulaVaultDB extends Dexie {
  formulas!: Table<FormulaItem, string>;
  sheets!: Table<SheetPageRecord, string>;
  quizSessions!: Table<QuizSessionRecord, string>;
  meta!: Table<MetaEntry, string>;
  organicQuestions!: Table<OrganicQuestionItem, string>;
  inorganicQuestions!: Table<InorganicQuestionItem, string>;

  constructor() {
    super("jee-formula-vault-db");
    this.version(1).stores({
      formulas:
        "id, chapter, classLevel, starred, inMistakeVault, lastAttemptAt, createdAt",
      sheets: "id, name, pageNumber, createdAt",
      quizSessions: "id, mode, completedAt",
      meta: "key",
    });
    this.version(2).stores({
      formulas:
        "id, chapter, classLevel, starred, inMistakeVault, lastAttemptAt, createdAt",
      sheets: "id, name, pageNumber, createdAt",
      quizSessions: "id, mode, completedAt",
      meta: "key",
      organicQuestions:
        "id, chapter, topic, starred, inMistakeVault, lastAttemptAt, createdAt",
    });
    this.version(3).stores({
      formulas:
        "id, chapter, classLevel, starred, inMistakeVault, lastAttemptAt, createdAt",
      sheets: "id, name, pageNumber, createdAt",
      quizSessions: "id, mode, completedAt",
      meta: "key",
      organicQuestions:
        "id, chapter, topic, starred, inMistakeVault, lastAttemptAt, createdAt",
      inorganicQuestions:
        "id, chapter, topic, starred, inMistakeVault, lastAttemptAt, createdAt",
    });
  }
}

export const db = new JeeFormulaVaultDB();

const STREAK_STORAGE_KEY = "jfv_streak_v1";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isFormulaMastered(formula: FormulaItem): boolean {
  if (formula.inMistakeVault) return false;
  if (formula.correctStreak >= 2) return true;
  return formula.timesSeen >= 1 && formula.timesCorrect >= 1 && formula.mistakeCount === 0;
}

export function getStreakMeta(): UserStreakMeta {
  if (typeof window === "undefined") {
    return { streakDays: 0, lastPracticeDate: null, todayCount: 0 };
  }
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return { streakDays: 0, lastPracticeDate: null, todayCount: 0 };
    const parsed = JSON.parse(raw) as UserStreakMeta;
    const today = getLocalDateKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getLocalDateKey(yesterdayDate);

    if (
      parsed.lastPracticeDate &&
      parsed.lastPracticeDate !== today &&
      parsed.lastPracticeDate !== yesterday
    ) {
      return { streakDays: 0, lastPracticeDate: parsed.lastPracticeDate, todayCount: 0 };
    }
    return {
      streakDays: parsed.streakDays || 0,
      lastPracticeDate: parsed.lastPracticeDate || null,
      todayCount: parsed.lastPracticeDate === today ? parsed.todayCount || 0 : 0,
    };
  } catch {
    return { streakDays: 0, lastPracticeDate: null, todayCount: 0 };
  }
}

export function bumpPracticeStreak(incrementQuestions = 1): UserStreakMeta {
  if (typeof window === "undefined") {
    return { streakDays: 0, lastPracticeDate: null, todayCount: 0 };
  }
  const current = getStreakMeta();
  const today = getLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);

  let nextStreak = current.streakDays;
  let nextTodayCount = current.todayCount;

  if (current.lastPracticeDate === today) {
    nextTodayCount += incrementQuestions;
    if (nextStreak === 0) nextStreak = 1;
  } else if (current.lastPracticeDate === yesterday) {
    nextStreak = Math.max(1, current.streakDays + 1);
    nextTodayCount = incrementQuestions;
  } else {
    nextStreak = 1;
    nextTodayCount = incrementQuestions;
  }

  const next: UserStreakMeta = {
    streakDays: nextStreak,
    lastPracticeDate: today,
    todayCount: nextTodayCount,
  };
  try {
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("jfv-stats-updated"));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

let seedPromise: Promise<void> | null = null;
let pchemSeedPromise: Promise<void> | null = null;

export async function ensurePhysicalChemSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (pchemSeedPromise) return pchemSeedPromise;

  pchemSeedPromise = (async () => {
    try {
      if (PHYSICAL_CHEM_FORMULAS.length === 0) return;
      const existingVersion = await db.meta.get("physicalChemSeedVersion");
      if (existingVersion?.value === PHYSICAL_CHEM_SEED_VERSION) return;

      const allExisting = await db.formulas.toArray();
      const statsById = new Map<
        string,
        Pick<
          FormulaItem,
          | "starred"
          | "timesSeen"
          | "timesCorrect"
          | "correctStreak"
          | "mistakeCount"
          | "inMistakeVault"
          | "lastAttemptAt"
        >
      >();
      const statsByKey = new Map<
        string,
        Pick<
          FormulaItem,
          | "starred"
          | "timesSeen"
          | "timesCorrect"
          | "correctStreak"
          | "mistakeCount"
          | "inMistakeVault"
          | "lastAttemptAt"
        >
      >();

      for (const f of allExisting) {
        const stats = {
          starred: f.starred,
          timesSeen: f.timesSeen,
          timesCorrect: f.timesCorrect,
          correctStreak: f.correctStreak,
          mistakeCount: f.mistakeCount,
          inMistakeVault: f.inMistakeVault,
          lastAttemptAt: f.lastAttemptAt,
        };
        statsById.set(f.id, stats);
        if (!statsByKey.has(`${f.chapter}::${f.topic}`)) {
          statsByKey.set(`${f.chapter}::${f.topic}`, stats);
        }
      }

      const oldPchemIds = allExisting
        .filter(
          (f) => f.subject === "Physical Chemistry" && f.isDefaultSample !== false
        )
        .map((f) => f.id);
      if (oldPchemIds.length > 0) {
        await db.formulas.bulkDelete(oldPchemIds);
      }

      const merged = PHYSICAL_CHEM_FORMULAS.map((sample) => {
        const prev =
          statsById.get(sample.id) ||
          statsByKey.get(`${sample.chapter}::${sample.topic}`);
        return prev ? { ...sample, ...prev } : sample;
      });

      if (merged.length > 0) {
        await db.formulas.bulkPut(merged);
      }
      await db.meta.put({
        key: "physicalChemSeedVersion",
        value: PHYSICAL_CHEM_SEED_VERSION,
      });
    } catch (err) {
      console.error("Failed seeding Physical Chemistry deck:", err);
    }
  })();

  return pchemSeedPromise;
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingVersion = await db.meta.get("seedVersion");
      const currentCount = await db.formulas.count();

      if (currentCount === 0) {
        await db.formulas.bulkPut(SAMPLE_FORMULAS);
        await db.meta.put({ key: "seedVersion", value: SAMPLE_SEED_VERSION });
        await ensurePhysicalChemSeeded();
        return;
      }

      if (existingVersion?.value !== SAMPLE_SEED_VERSION) {
        const allExisting = await db.formulas.toArray();
        const statsByKey = new Map(
          allExisting.map((f) => [
            `${f.chapter}::${f.topic}`,
            {
              starred: f.starred,
              timesSeen: f.timesSeen,
              timesCorrect: f.timesCorrect,
              correctStreak: f.correctStreak,
              mistakeCount: f.mistakeCount,
              inMistakeVault: f.inMistakeVault,
              lastAttemptAt: f.lastAttemptAt,
            },
          ])
        );
        const oldSampleIds = allExisting
          .filter(
            (f) =>
              f.subject !== "Physical Chemistry" && f.isDefaultSample !== false
          )
          .map((f) => f.id);
        if (oldSampleIds.length > 0) {
          await db.formulas.bulkDelete(oldSampleIds);
        }
        const mergedSamples = SAMPLE_FORMULAS.map((sample) => {
          const prevStats = statsByKey.get(`${sample.chapter}::${sample.topic}`);
          return prevStats ? { ...sample, ...prevStats } : sample;
        });
        await db.formulas.bulkPut(mergedSamples);
        await db.meta.put({ key: "seedVersion", value: SAMPLE_SEED_VERSION });
      }

      await ensurePhysicalChemSeeded();
    } catch (err) {
      console.error("Failed seeding formula vault:", err);
    }
  })();

  return seedPromise;
}

export async function restoreDefaultEdunitiDeck(): Promise<number> {
  const existingMap = new Map(
    (await db.formulas.toArray()).map((item) => [item.id, item])
  );
  let restored = 0;
  const toPut: FormulaItem[] = [];
  for (const sample of [...SAMPLE_FORMULAS, ...PHYSICAL_CHEM_FORMULAS]) {
    if (!existingMap.has(sample.id)) {
      toPut.push(sample);
      restored++;
    }
  }
  if (toPut.length > 0) {
    await db.formulas.bulkPut(toPut);
  }
  await db.meta.put({ key: "seedVersion", value: SAMPLE_SEED_VERSION });
  if (PHYSICAL_CHEM_FORMULAS.length > 0) {
    await db.meta.put({
      key: "physicalChemSeedVersion",
      value: PHYSICAL_CHEM_SEED_VERSION,
    });
  }
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return restored;
}

export async function recordFormulaAttempt(
  formulaId: string,
  isCorrect: boolean
): Promise<FormulaItem | undefined> {
  const item = await db.formulas.get(formulaId);
  if (!item) return undefined;

  const now = Date.now();
  const nextStreak = isCorrect ? (item.correctStreak || 0) + 1 : 0;
  // Automatic Mistake Vault: added on wrong answer; cleared once answered right twice in a row.
  const nextInMistakeVault = !isCorrect
    ? true
    : item.inMistakeVault
    ? nextStreak < 2
    : false;

  const updated: FormulaItem = {
    ...item,
    timesSeen: (item.timesSeen || 0) + 1,
    timesCorrect: (item.timesCorrect || 0) + (isCorrect ? 1 : 0),
    correctStreak: nextStreak,
    mistakeCount: (item.mistakeCount || 0) + (isCorrect ? 0 : 1),
    inMistakeVault: nextInMistakeVault,
    lastAttemptAt: now,
  };

  await db.formulas.put(updated);
  bumpPracticeStreak(1);
  return updated;
}

export async function applyBaselineFormulaAttempt(
  baseline: FormulaItem,
  isCorrect: boolean,
  isFirstAttemptForSlot: boolean
): Promise<FormulaItem | undefined> {
  const live = await db.formulas.get(baseline.id);
  const baseSeen = baseline.timesSeen || 0;
  const baseCorrect = baseline.timesCorrect || 0;
  const baseStreak = baseline.correctStreak || 0;
  const baseMistakeCount = baseline.mistakeCount || 0;
  const wasInMistake = Boolean(baseline.inMistakeVault);

  const nextStreak = isCorrect ? baseStreak + 1 : 0;
  const nextInMistakeVault = !isCorrect
    ? true
    : wasInMistake
    ? nextStreak < 2
    : false;

  const updated: FormulaItem = {
    ...(live ?? baseline),
    timesSeen: baseSeen + 1,
    timesCorrect: baseCorrect + (isCorrect ? 1 : 0),
    correctStreak: nextStreak,
    mistakeCount: baseMistakeCount + (isCorrect ? 0 : 1),
    inMistakeVault: nextInMistakeVault,
    lastAttemptAt: Date.now(),
  };

  await db.formulas.put(updated);
  if (isFirstAttemptForSlot) {
    bumpPracticeStreak(1);
  }
  return updated;
}

export async function toggleFormulaStar(formulaId: string): Promise<boolean> {
  const item = await db.formulas.get(formulaId);
  if (!item) return false;
  const nextStarred = !item.starred;
  await db.formulas.update(formulaId, { starred: nextStarred });
  return nextStarred;
}

export async function saveExtractedDrafts(
  drafts: ExtractedFormulaDraft[]
): Promise<number> {
  const approved = drafts.filter((d) => d.selected && d.correctFormulaLatex.trim());
  if (approved.length === 0) return 0;

  const now = Date.now();
  const items: FormulaItem[] = approved.map((d, idx) => ({
    id: `custom-${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    chapter: d.chapter.trim() || "Custom Physics",
    classLevel: (d.classLevel || "Custom") as ClassLevel,
    subject: d.subject ?? "Physics",
    topic: d.topic.trim() || "Formula Card",
    question: d.question.trim() || "Recall the formula from your uploaded sheet:",
    correctFormulaLatex: d.correctFormulaLatex.trim(),
    distractorsLatex: [
      d.distractorsLatex[0]?.trim() || "0",
      d.distractorsLatex[1]?.trim() || "1",
      d.distractorsLatex[2]?.trim() || "2",
    ],
    conditionNote: d.conditionNote.trim(),
    croppedImage: d.croppedImage,
    sourceSheetName: d.sourceSheetName,
    sourcePage: d.sourcePage,
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: now + idx,
    isDefaultSample: false,
  }));

  await db.formulas.bulkPut(items);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return items.length;
}

export async function saveQuizSession(session: QuizSessionRecord): Promise<void> {
  await db.quizSessions.put(session);
  window.dispatchEvent(new Event("jfv-stats-updated"));
}

export async function saveUploadedSheetPage(
  page: SheetPageRecord
): Promise<void> {
  await db.sheets.put(page);
}

export async function deleteFormulas(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;
  await db.formulas.bulkDelete(ids);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return ids.length;
}

export async function restoreFormulas(items: FormulaItem[]): Promise<void> {
  if (items.length === 0) return;
  await db.formulas.bulkPut(items);
  window.dispatchEvent(new Event("jfv-stats-updated"));
}

// ═══════════════════════════════════════════════════════════════
// Organic Chemistry Revision Store Helpers
// ═══════════════════════════════════════════════════════════════

export function isOrganicMastered(item: OrganicQuestionItem): boolean {
  if (item.inMistakeVault) return false;
  if (item.correctStreak >= 2) return true;
  return item.timesSeen >= 1 && item.timesCorrect >= 1 && item.mistakeCount === 0;
}

let organicSeedPromise: Promise<void> | null = null;

export async function ensureOrganicSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (organicSeedPromise) return organicSeedPromise;

  organicSeedPromise = (async () => {
    try {
      const existingVersion = await db.meta.get("organicSeedVersion");
      const currentCount = await db.organicQuestions.count();

      if (currentCount === 0) {
        await db.organicQuestions.bulkPut(ORGANIC_SAMPLE_QUESTIONS);
        await db.meta.put({
          key: "organicSeedVersion",
          value: ORGANIC_SEED_VERSION,
        });
        return;
      }

      if (existingVersion?.value !== ORGANIC_SEED_VERSION) {
        const allExisting = await db.organicQuestions.toArray();
        const statsById = new Map(
          allExisting.map((q) => [
            q.id,
            {
              starred: q.starred,
              timesSeen: q.timesSeen,
              timesCorrect: q.timesCorrect,
              correctStreak: q.correctStreak,
              mistakeCount: q.mistakeCount,
              inMistakeVault: q.inMistakeVault,
              lastAttemptAt: q.lastAttemptAt,
            },
          ])
        );
        const oldSampleIds = allExisting
          .filter((q) => q.isDefaultSample !== false)
          .map((q) => q.id);
        if (oldSampleIds.length > 0) {
          await db.organicQuestions.bulkDelete(oldSampleIds);
        }
        const merged = ORGANIC_SAMPLE_QUESTIONS.map((sample) => {
          const prev = statsById.get(sample.id);
          return prev ? { ...sample, ...prev } : sample;
        });
        await db.organicQuestions.bulkPut(merged);
        await db.meta.put({
          key: "organicSeedVersion",
          value: ORGANIC_SEED_VERSION,
        });
      }
    } catch (err) {
      console.error("Failed seeding organic chemistry deck:", err);
    }
  })();

  return organicSeedPromise;
}

export async function recordOrganicAttempt(
  questionId: string,
  isCorrect: boolean
): Promise<OrganicQuestionItem | undefined> {
  const item = await db.organicQuestions.get(questionId);
  if (!item) return undefined;

  const now = Date.now();
  const nextStreak = isCorrect ? (item.correctStreak || 0) + 1 : 0;
  const nextInMistakeVault = !isCorrect
    ? true
    : item.inMistakeVault
    ? nextStreak < 2
    : false;

  const updated: OrganicQuestionItem = {
    ...item,
    timesSeen: (item.timesSeen || 0) + 1,
    timesCorrect: (item.timesCorrect || 0) + (isCorrect ? 1 : 0),
    correctStreak: nextStreak,
    mistakeCount: (item.mistakeCount || 0) + (isCorrect ? 0 : 1),
    inMistakeVault: nextInMistakeVault,
    lastAttemptAt: now,
  };

  await db.organicQuestions.put(updated);
  bumpPracticeStreak(1);
  return updated;
}

export async function toggleOrganicStar(questionId: string): Promise<boolean> {
  const item = await db.organicQuestions.get(questionId);
  if (!item) return false;
  const nextStarred = !item.starred;
  await db.organicQuestions.update(questionId, { starred: nextStarred });
  return nextStarred;
}

export interface NewOrganicQuestionInput {
  chapter: string;
  topic: string;
  title: string;
  question: string;
  reactionEquation?: string;
  correctText: string;
  distractorsText: [string, string, string];
  mechanismNote: string;
  trapNote: string;
  difficulty?: OrganicDifficulty;
}

export async function addCustomOrganicQuestion(
  input: NewOrganicQuestionInput
): Promise<OrganicQuestionItem> {
  const now = Date.now();
  const item: OrganicQuestionItem = {
    id: `oc-custom-${now}-${Math.random().toString(36).slice(2, 7)}`,
    chapter: input.chapter.trim() || "Custom Organic",
    topic: input.topic.trim() || "Reaction & Mechanism",
    title: input.title.trim() || "Custom OC Question",
    question: input.question.trim(),
    reactionEquation: input.reactionEquation?.trim() || undefined,
    correctOption: { text: input.correctText.trim() } satisfies OrganicOption,
    distractors: [
      { text: input.distractorsText[0].trim() },
      { text: input.distractorsText[1].trim() },
      { text: input.distractorsText[2].trim() },
    ],
    mechanismNote: input.mechanismNote.trim(),
    trapNote: input.trapNote.trim(),
    difficulty: input.difficulty || "Tricky",
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: now,
    isDefaultSample: false,
  };

  await db.organicQuestions.put(item);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return item;
}

export async function deleteOrganicQuestions(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;
  await db.organicQuestions.bulkDelete(ids);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return ids.length;
}

export async function restoreDefaultOrganicDeck(): Promise<number> {
  const existingMap = new Map(
    (await db.organicQuestions.toArray()).map((q) => [q.id, q])
  );
  let restored = 0;
  const toPut: OrganicQuestionItem[] = [];
  for (const sample of ORGANIC_SAMPLE_QUESTIONS) {
    if (!existingMap.has(sample.id)) {
      toPut.push(sample);
      restored++;
    }
  }
  if (toPut.length > 0) {
    await db.organicQuestions.bulkPut(toPut);
  }
  await db.meta.put({
    key: "organicSeedVersion",
    value: ORGANIC_SEED_VERSION,
  });
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return restored;
}

// ═══════════════════════════════════════════════════════════════
// Inorganic Chemistry (IOC) Revision Store Helpers
// ═══════════════════════════════════════════════════════════════

export function isInorganicMastered(item: InorganicQuestionItem): boolean {
  if (item.inMistakeVault) return false;
  if (item.correctStreak >= 2) return true;
  return item.timesSeen >= 1 && item.timesCorrect >= 1 && item.mistakeCount === 0;
}

let inorganicSeedPromise: Promise<void> | null = null;

export async function ensureInorganicSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (inorganicSeedPromise) return inorganicSeedPromise;

  inorganicSeedPromise = (async () => {
    try {
      const existingVersion = await db.meta.get("inorganicSeedVersion");
      const currentCount = await db.inorganicQuestions.count();

      if (currentCount === 0) {
        await db.inorganicQuestions.bulkPut(INORGANIC_SAMPLE_QUESTIONS);
        await db.meta.put({
          key: "inorganicSeedVersion",
          value: INORGANIC_SEED_VERSION,
        });
        return;
      }

      if (existingVersion?.value !== INORGANIC_SEED_VERSION) {
        const allExisting = await db.inorganicQuestions.toArray();
        const statsById = new Map(
          allExisting.map((q) => [
            q.id,
            {
              starred: q.starred,
              timesSeen: q.timesSeen,
              timesCorrect: q.timesCorrect,
              correctStreak: q.correctStreak,
              mistakeCount: q.mistakeCount,
              inMistakeVault: q.inMistakeVault,
              lastAttemptAt: q.lastAttemptAt,
            },
          ])
        );
        const oldSampleIds = allExisting
          .filter((q) => q.isDefaultSample !== false)
          .map((q) => q.id);
        if (oldSampleIds.length > 0) {
          await db.inorganicQuestions.bulkDelete(oldSampleIds);
        }
        const merged = INORGANIC_SAMPLE_QUESTIONS.map((sample) => {
          const prev = statsById.get(sample.id);
          return prev ? { ...sample, ...prev } : sample;
        });
        await db.inorganicQuestions.bulkPut(merged);
        await db.meta.put({
          key: "inorganicSeedVersion",
          value: INORGANIC_SEED_VERSION,
        });
      }
    } catch (err) {
      console.error("Failed seeding inorganic chemistry deck:", err);
    }
  })();

  return inorganicSeedPromise;
}

export async function recordInorganicAttempt(
  questionId: string,
  isCorrect: boolean
): Promise<InorganicQuestionItem | undefined> {
  const item = await db.inorganicQuestions.get(questionId);
  if (!item) return undefined;

  const now = Date.now();
  const nextStreak = isCorrect ? (item.correctStreak || 0) + 1 : 0;
  const nextInMistakeVault = !isCorrect
    ? true
    : item.inMistakeVault
    ? nextStreak < 2
    : false;

  const updated: InorganicQuestionItem = {
    ...item,
    timesSeen: (item.timesSeen || 0) + 1,
    timesCorrect: (item.timesCorrect || 0) + (isCorrect ? 1 : 0),
    correctStreak: nextStreak,
    mistakeCount: (item.mistakeCount || 0) + (isCorrect ? 0 : 1),
    inMistakeVault: nextInMistakeVault,
    lastAttemptAt: now,
  };

  await db.inorganicQuestions.put(updated);
  bumpPracticeStreak(1);
  return updated;
}

export async function toggleInorganicStar(questionId: string): Promise<boolean> {
  const item = await db.inorganicQuestions.get(questionId);
  if (!item) return false;
  const nextStarred = !item.starred;
  await db.inorganicQuestions.update(questionId, { starred: nextStarred });
  return nextStarred;
}

export interface NewInorganicQuestionInput {
  chapter: string;
  topic: string;
  title: string;
  question: string;
  trendSummary?: string;
  correctOption: string;
  distractors: [string, string, string];
  explanationNote: string;
  trapNote: string;
  difficulty?: InorganicDifficulty;
}

export async function addCustomInorganicQuestion(
  input: NewInorganicQuestionInput
): Promise<InorganicQuestionItem> {
  const now = Date.now();
  const item: InorganicQuestionItem = {
    id: `ioc-custom-${now}-${Math.random().toString(36).slice(2, 7)}`,
    chapter: input.chapter.trim() || "Custom Inorganic",
    topic: input.topic.trim() || "Trends & Exceptions",
    title: input.title.trim() || "Custom IOC Question",
    question: input.question.trim(),
    trendSummary: input.trendSummary?.trim() || undefined,
    correctOption: input.correctOption.trim(),
    distractors: [
      input.distractors[0].trim(),
      input.distractors[1].trim(),
      input.distractors[2].trim(),
    ],
    explanationNote: input.explanationNote.trim(),
    trapNote: input.trapNote.trim(),
    difficulty: input.difficulty || "Tricky",
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: now,
    isDefaultSample: false,
  };

  await db.inorganicQuestions.put(item);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return item;
}

export async function deleteInorganicQuestions(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;
  await db.inorganicQuestions.bulkDelete(ids);
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return ids.length;
}

export async function restoreDefaultInorganicDeck(): Promise<number> {
  const existingMap = new Map(
    (await db.inorganicQuestions.toArray()).map((q) => [q.id, q])
  );
  let restored = 0;
  const toPut: InorganicQuestionItem[] = [];
  for (const sample of INORGANIC_SAMPLE_QUESTIONS) {
    if (!existingMap.has(sample.id)) {
      toPut.push(sample);
      restored++;
    }
  }
  if (toPut.length > 0) {
    await db.inorganicQuestions.bulkPut(toPut);
  }
  await db.meta.put({
    key: "inorganicSeedVersion",
    value: INORGANIC_SEED_VERSION,
  });
  window.dispatchEvent(new Event("jfv-stats-updated"));
  return restored;
}
