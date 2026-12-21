export type ClassLevel = "11th" | "12th" | "Custom";

export type SubjectKind = "Physics" | "Physical Chemistry";

export type FormulaContentKind = "formula" | "graph" | "concept";

export interface FormulaItem {
  id: string;
  chapter: string;
  classLevel: ClassLevel;
  subject?: SubjectKind;
  contentKind?: FormulaContentKind;
  topic: string;
  question: string;
  correctFormulaLatex: string;
  distractorsLatex: [string, string, string];
  conditionNote: string;
  croppedImage?: string;
  sourceSheetName?: string;
  sourcePage?: number;
  starred: boolean;
  timesSeen: number;
  timesCorrect: number;
  correctStreak: number;
  mistakeCount: number;
  inMistakeVault: boolean;
  lastAttemptAt?: number;
  createdAt: number;
  isDefaultSample?: boolean;
}

export interface SheetPageRecord {
  id: string;
  name: string;
  pageNumber: number;
  imageDataUrl: string;
  width: number;
  height: number;
  createdAt: number;
}

export interface ChapterBreakdownItem {
  chapter: string;
  total: number;
  correct: number;
}

export interface QuizSessionRecord {
  id: string;
  mode: "chapter" | "mix" | "mistakes" | "starred" | "retest";
  chapters: string[];
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  avgTimeMs: number;
  timerSeconds: number; // 0 = off
  missedIds: string[];
  chapterBreakdown: ChapterBreakdownItem[];
  completedAt: number;
}

export interface ExtractedFormulaDraft {
  tempId: string;
  selected: boolean;
  chapter: string;
  classLevel: ClassLevel;
  subject?: SubjectKind;
  topic: string;
  question: string;
  correctFormulaLatex: string;
  distractorsLatex: [string, string, string];
  conditionNote: string;
  croppedImage?: string;
  sourceSheetName?: string;
  sourcePage?: number;
}

export interface UserStreakMeta {
  streakDays: number;
  lastPracticeDate: string | null; // YYYY-MM-DD local date
  todayCount: number;
}

export type OrganicDifficulty = "Tricky" | "JEE PYQ" | "Trap";

export interface OrganicOption {
  text: string;
  structureId?: string;
}

export interface OrganicQuestionItem {
  id: string;
  chapter: string;
  topic: string;
  slideRef?: string;
  title: string;
  question: string;
  questionStructureId?: string;
  reactionEquation?: string;
  correctOption: OrganicOption;
  distractors: [OrganicOption, OrganicOption, OrganicOption];
  mechanismNote: string;
  trapNote: string;
  difficulty: OrganicDifficulty;
  starred: boolean;
  timesSeen: number;
  timesCorrect: number;
  correctStreak: number;
  mistakeCount: number;
  inMistakeVault: boolean;
  lastAttemptAt?: number;
  createdAt: number;
  isDefaultSample?: boolean;
}

export type InorganicDifficulty = "Tricky" | "JEE PYQ" | "Trap";

export interface InorganicQuestionItem {
  id: string;
  chapter: string;
  topic: string;
  pageRef?: string;
  title: string;
  question: string;
  trendSummary?: string;
  correctOption: string;
  distractors: [string, string, string];
  explanationNote: string;
  trapNote: string;
  difficulty: InorganicDifficulty;
  starred: boolean;
  timesSeen: number;
  timesCorrect: number;
  correctStreak: number;
  mistakeCount: number;
  inMistakeVault: boolean;
  lastAttemptAt?: number;
  createdAt: number;
  isDefaultSample?: boolean;
}
