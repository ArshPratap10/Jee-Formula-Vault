"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileImage,
  Flag,
  Info,
  LayoutGrid,
  PencilLine,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { ConstantsDrawer } from "@/components/ConstantsDrawer";
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula, RichMathText } from "@/components/MathFormula";
import {
  applyBaselineFormulaAttempt,
  db,
  deleteFormulas,
  ensureDatabaseSeeded,
  ensurePhysicalChemSeeded,
  isFormulaMastered,
  saveQuizSession,
  toggleFormulaStar,
} from "@/lib/db";
import type {
  ChapterBreakdownItem,
  FormulaItem,
  QuizSessionRecord,
} from "@/lib/types";

interface ShuffledOption {
  label: "A" | "B" | "C" | "D";
  latex: string;
  isCorrect: boolean;
}

interface PreparedQuestion {
  formula: FormulaItem;
  options: ShuffledOption[];
}

type QuestionStage = "recall" | "options" | "revealed";
type OutcomeType = "correct" | "wrong" | "timeout" | "marked_wrong" | "skipped";

interface QuestionSlotState {
  stage: QuestionStage;
  selectedIdx: number | null;
  outcome: OutcomeType | null;
  timeMs: number;
  mistakeFeedback: string | null;
  recordedInDb: boolean;
}

function createInitialSlot(): QuestionSlotState {
  return {
    stage: "recall",
    selectedIdx: null,
    outcome: null,
    timeMs: 0,
    mistakeFeedback: null,
    recordedInDb: false,
  };
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const OPTION_LABELS: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];

function QuizEngineInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const chaptersParam = searchParams.get("chapters") || "";
  const modeParam = (searchParams.get("mode") ||
    "chapter") as QuizSessionRecord["mode"];
  const lengthParam = searchParams.get("length") || "all";
  const timerParam = Number(searchParams.get("timer") || "0");
  const focusParam = searchParams.get("focus") || "all";
  const idsParam = searchParams.get("ids") || "";
  const subjectParam = searchParams.get("subject") || "";

  const timerLimit = timerParam === 15 || timerParam === 30 ? timerParam : 0;

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [slotStates, setSlotStates] = useState<QuestionSlotState[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(timerLimit);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showAllToggleGrid, setShowAllToggleGrid] = useState(false);
  const [constantsOpen, setConstantsOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [runKey, setRunKey] = useState(0);

  const baselinesRef = useRef<Map<string, FormulaItem>>(new Map());
  const questionStartRef = useRef<number>(0);
  const sessionSavedRef = useRef<boolean>(false);

  const loadQuizQuestions = useCallback(async () => {
    await ensureDatabaseSeeded();
    await ensurePhysicalChemSeeded();
    const all = await db.formulas.toArray();
    let pool: FormulaItem[] = all;

    if (subjectParam === "physical") {
      pool = all.filter((f) => f.subject === "Physical Chemistry");
    } else if (subjectParam === "physics") {
      pool = all.filter((f) => (f.subject ?? "Physics") === "Physics");
    }

    if (idsParam.trim()) {
      const idSet = new Set(idsParam.split("||").filter(Boolean));
      pool = all.filter((f) => idSet.has(f.id));
    } else if (modeParam === "mistakes") {
      pool = pool.filter((f) => f.inMistakeVault);
    } else if (modeParam === "starred") {
      pool = pool.filter((f) => f.starred);
    } else if (chaptersParam.trim()) {
      const chapterSet = new Set(
        chaptersParam
          .split("||")
          .map((c) => c.trim())
          .filter(Boolean)
      );
      pool = pool.filter((f) => chapterSet.has(f.chapter));
      if (focusParam === "unmastered") {
        const unmastered = pool.filter((f) => !isFormulaMastered(f));
        if (unmastered.length > 0) pool = unmastered;
      }
    }

    const shuffled = shuffleArray(pool);
    const maxLen =
      lengthParam === "all"
        ? shuffled.length
        : Math.max(1, Number(lengthParam) || shuffled.length);
    const chosen = shuffled.slice(0, maxLen);

    return chosen.map((formula) => {
      const rawOptions = [
        { latex: formula.correctFormulaLatex, isCorrect: true },
        ...formula.distractorsLatex.slice(0, 3).map((d) => ({
          latex: d,
          isCorrect: false,
        })),
      ];
      const mixed = shuffleArray(rawOptions).map((opt, idx) => ({
        label: OPTION_LABELS[idx],
        latex: opt.latex,
        isCorrect: opt.isCorrect,
      }));
      return { formula, options: mixed };
    });
  }, [chaptersParam, focusParam, idsParam, lengthParam, modeParam, subjectParam]);

  useEffect(() => {
    let cancelled = false;
    void loadQuizQuestions().then((prepared) => {
      if (cancelled) return;
      const baseMap = new Map<string, FormulaItem>();
      for (const q of prepared) {
        baseMap.set(q.formula.id, { ...q.formula });
      }
      baselinesRef.current = baseMap;
      setQuestions(prepared);
      setSlotStates(prepared.map(() => createInitialSlot()));
      setQuizFinished(false);
      setCurrentIdx(0);
      setShowAllToggleGrid(false);
      sessionSavedRef.current = false;
      setTimeLeft(timerLimit);
      questionStartRef.current = Date.now();
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [loadQuizQuestions, runKey, timerLimit]);

  const currentQuestion = questions[currentIdx];
  const currentSlot = slotStates[currentIdx] ?? createInitialSlot();

  const isPhysicalQuiz = useMemo(() => {
    if (subjectParam === "physical") return true;
    if (subjectParam === "physics") return false;
    return (
      questions.length > 0 &&
      questions.every((q) => q.formula.subject === "Physical Chemistry")
    );
  }, [questions, subjectParam]);

  const backHomeHref = isPhysicalQuiz ? "/physical" : "/";
  const retestSubjectQuery = isPhysicalQuiz
    ? "&subject=physical"
    : subjectParam === "physics"
    ? "&subject=physics"
    : "";

  const setCurrentStage = useCallback(
    (nextStage: QuestionStage) => {
      setSlotStates((prev) =>
        prev.map((slot, idx) =>
          idx === currentIdx ? { ...slot, stage: nextStage } : slot
        )
      );
    },
    [currentIdx]
  );

  const goToQuestion = useCallback(
    (targetIdx: number) => {
      if (targetIdx < 0 || targetIdx >= questions.length) return;
      setCurrentIdx(targetIdx);
      setTimeLeft(timerLimit);
      questionStartRef.current = Date.now();
    },
    [questions.length, timerLimit]
  );

  const finishAndSaveSession = useCallback(
    async (slotsSnapshot?: QuestionSlotState[]) => {
      setQuizFinished(true);
      const finalSlots = slotsSnapshot ?? slotStates;
      const answeredEntries = questions
        .map((q, idx) => ({ question: q, slot: finalSlots[idx] }))
        .filter(
          (entry) =>
            entry.slot &&
            entry.slot.outcome !== null &&
            entry.slot.outcome !== "skipped"
        );

      if (!sessionSavedRef.current && answeredEntries.length > 0) {
        sessionSavedRef.current = true;
        const totalQuestions = answeredEntries.length;
        const correctCount = answeredEntries.filter(
          (e) => e.slot.outcome === "correct"
        ).length;
        const avgTimeMs = Math.round(
          answeredEntries.reduce((acc, e) => acc + e.slot.timeMs, 0) /
            Math.max(1, totalQuestions)
        );
        const missedIds = answeredEntries
          .filter((e) => e.slot.outcome !== "correct")
          .map((e) => e.question.formula.id);

        const bdMap = new Map<string, { total: number; correct: number }>();
        for (const e of answeredEntries) {
          const ch = e.question.formula.chapter;
          const entry = bdMap.get(ch) || { total: 0, correct: 0 };
          entry.total += 1;
          if (e.slot.outcome === "correct") entry.correct += 1;
          bdMap.set(ch, entry);
        }
        const chapterBreakdown: ChapterBreakdownItem[] = Array.from(
          bdMap.entries()
        ).map(([chapter, stats]) => ({
          chapter,
          total: stats.total,
          correct: stats.correct,
        }));

        await saveQuizSession({
          id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mode: modeParam,
          chapters: Array.from(bdMap.keys()),
          totalQuestions,
          correctCount,
          accuracy: Math.round(
            (correctCount / Math.max(1, totalQuestions)) * 100
          ),
          avgTimeMs,
          timerSeconds: timerLimit,
          missedIds,
          chapterBreakdown,
          completedAt: Date.now(),
        });
      }
    },
    [modeParam, questions, slotStates, timerLimit]
  );

  const commitOutcome = useCallback(
    async (
      optIndex: number | null,
      outcome: Exclude<OutcomeType, "skipped">
    ) => {
      if (!currentQuestion || currentSlot.stage === "revealed") return;

      const elapsedMs = Math.max(250, Date.now() - questionStartRef.current);
      const isCorrect = outcome === "correct";
      const targetFormulaId = currentQuestion.formula.id;
      const targetIdx = currentIdx;
      const isFirstAttempt = !currentSlot.recordedInDb;

      const baseline =
        baselinesRef.current.get(targetFormulaId) ?? currentQuestion.formula;
      const wasInMistakes = Boolean(baseline.inMistakeVault);

      const updated = await applyBaselineFormulaAttempt(
        baseline,
        isCorrect,
        isFirstAttempt
      );

      let feedbackMsg: string | null = null;
      if (updated) {
        if (!isCorrect) {
          feedbackMsg =
            "Added to Mistake Vault (recall correctly twice in a row to clear).";
        } else if (wasInMistakes && updated.inMistakeVault) {
          feedbackMsg = `Mistake Vault streak: ${updated.correctStreak}/2 — 1 more consecutive correct clears it.`;
        } else if (wasInMistakes && !updated.inMistakeVault) {
          feedbackMsg = "2/2 streak reached — cleared from Mistake Vault!";
        }
        setQuestions((prev) =>
          prev.map((q) =>
            q.formula.id === targetFormulaId ? { ...q, formula: updated } : q
          )
        );
      }

      setSlotStates((prev) =>
        prev.map((slot, idx) =>
          idx === targetIdx
            ? {
                stage: "revealed",
                selectedIdx: optIndex,
                outcome,
                timeMs: elapsedMs,
                mistakeFeedback: feedbackMsg,
                recordedInDb: true,
              }
            : slot
        )
      );
    },
    [currentIdx, currentQuestion, currentSlot.recordedInDb, currentSlot.stage]
  );

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (!currentQuestion || currentSlot.stage !== "options") return;
      const isRight = Boolean(currentQuestion.options[optIndex]?.isCorrect);
      void commitOutcome(optIndex, isRight ? "correct" : "wrong");
    },
    [commitOutcome, currentQuestion, currentSlot.stage]
  );

  const handleMarkWrong = useCallback(() => {
    if (!currentQuestion || currentSlot.stage === "revealed") return;
    void commitOutcome(null, "marked_wrong");
  }, [commitOutcome, currentQuestion, currentSlot.stage]);

  const handleChangeAnswer = useCallback(
    (targetStage: "options" | "recall" = "options") => {
      if (!currentQuestion) return;
      questionStartRef.current = Date.now();
      setTimeLeft(timerLimit);
      setSlotStates((prev) =>
        prev.map((slot, idx) =>
          idx === currentIdx ? { ...slot, stage: targetStage } : slot
        )
      );
    },
    [currentIdx, currentQuestion, timerLimit]
  );

  const handleAdvanceNext = useCallback(async () => {
    if (currentIdx + 1 >= questions.length) {
      await finishAndSaveSession();
      return;
    }
    goToQuestion(currentIdx + 1);
  }, [currentIdx, finishAndSaveSession, goToQuestion, questions.length]);

  const handleSkipQuestion = useCallback(async () => {
    if (!currentQuestion || currentSlot.stage === "revealed") return;
    const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
    const nextSlots = slotStates.map((slot, idx) =>
      idx === currentIdx
        ? {
            ...slot,
            stage: "recall" as QuestionStage,
            selectedIdx: null,
            outcome: "skipped" as OutcomeType,
            timeMs: elapsedMs,
          }
        : slot
    );
    setSlotStates(nextSlots);

    if (currentIdx + 1 >= questions.length) {
      await finishAndSaveSession(nextSlots);
      return;
    }
    goToQuestion(currentIdx + 1);
  }, [
    currentIdx,
    currentQuestion,
    currentSlot.stage,
    finishAndSaveSession,
    goToQuestion,
    questions.length,
    slotStates,
  ]);

  // Countdown timer
  useEffect(() => {
    if (
      loading ||
      quizFinished ||
      !currentQuestion ||
      timerLimit === 0 ||
      currentSlot.stage === "revealed"
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor(
        (Date.now() - questionStartRef.current) / 1000
      );
      const remaining = Math.max(0, timerLimit - elapsedSec);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        void commitOutcome(null, "timeout");
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [
    commitOutcome,
    currentQuestion,
    currentSlot.stage,
    loading,
    quizFinished,
    timerLimit,
  ]);

  const handleToggleStar = useCallback(async () => {
    if (!currentQuestion) return;
    const nextStar = await toggleFormulaStar(currentQuestion.formula.id);
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === currentIdx
          ? { ...q, formula: { ...q.formula, starred: nextStar } }
          : q
      )
    );
  }, [currentIdx, currentQuestion]);

  const handleRemoveCurrentQuestion = useCallback(async () => {
    if (!currentQuestion) return;
    const removedId = currentQuestion.formula.id;
    await deleteFormulas([removedId]);
    const nextQuestions = questions.filter((q) => q.formula.id !== removedId);
    const nextSlots = slotStates.filter((_, idx) => idx !== currentIdx);
    setQuestions(nextQuestions);
    setSlotStates(nextSlots);
    if (nextQuestions.length === 0) {
      return;
    }
    const clampedIdx = Math.min(currentIdx, nextQuestions.length - 1);
    setCurrentIdx(clampedIdx);
    setTimeLeft(timerLimit);
    questionStartRef.current = Date.now();
  }, [currentIdx, currentQuestion, questions, slotStates, timerLimit]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxSrc || quizFinished || loading || !currentQuestion) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;

      const key = e.key.toLowerCase();

      if (key === "c") {
        e.preventDefault();
        setConstantsOpen((v) => !v);
        return;
      }

      if (constantsOpen) return;

      if (key === "g") {
        e.preventDefault();
        setShowAllToggleGrid((v) => !v);
        return;
      }

      if (key === "s") {
        e.preventDefault();
        void handleToggleStar();
        return;
      }

      if (e.key === "ArrowLeft") {
        if (currentIdx > 0) {
          e.preventDefault();
          goToQuestion(currentIdx - 1);
        }
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentSlot.stage === "revealed") {
          void handleAdvanceNext();
        } else if (currentIdx + 1 < questions.length) {
          goToQuestion(currentIdx + 1);
        }
        return;
      }

      if (currentSlot.stage === "recall") {
        if (key === "o" || key === " " || key === "enter") {
          e.preventDefault();
          setCurrentStage("options");
        } else if (key === "x") {
          e.preventDefault();
          handleMarkWrong();
        } else if (key === "k") {
          e.preventDefault();
          void handleSkipQuestion();
        }
        return;
      }

      if (currentSlot.stage === "options") {
        const keyMap: Record<string, number> = {
          "1": 0,
          a: 0,
          "2": 1,
          b: 1,
          "3": 2,
          c: 2,
          "4": 3,
          d: 3,
        };
        if (key in keyMap && keyMap[key] < currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(keyMap[key]);
        } else if (key === "x") {
          e.preventDefault();
          handleMarkWrong();
        } else if (key === "k") {
          e.preventDefault();
          void handleSkipQuestion();
        }
        return;
      }

      if (currentSlot.stage === "revealed") {
        if (key === "r") {
          e.preventDefault();
          handleChangeAnswer("options");
        } else if (key === "enter" || key === " ") {
          e.preventDefault();
          void handleAdvanceNext();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    constantsOpen,
    currentIdx,
    currentQuestion,
    currentSlot.stage,
    goToQuestion,
    handleAdvanceNext,
    handleChangeAnswer,
    handleMarkWrong,
    handleSelectOption,
    handleSkipQuestion,
    handleToggleStar,
    lightboxSrc,
    loading,
    questions.length,
    quizFinished,
    setCurrentStage,
  ]);

  const summaryStats = useMemo(() => {
    const entries = questions.map((q, idx) => ({
      question: q,
      slot: slotStates[idx] ?? createInitialSlot(),
    }));
    const answered = entries.filter(
      (e) => e.slot.outcome !== null && e.slot.outcome !== "skipped"
    );
    const skipped = entries.filter(
      (e) => e.slot.outcome === "skipped" || e.slot.outcome === null
    );
    const correct = answered.filter((e) => e.slot.outcome === "correct").length;
    const accuracy =
      answered.length > 0 ? Math.round((correct / answered.length) * 100) : 0;
    const avgSec =
      answered.length > 0
        ? (
            answered.reduce((s, e) => s + e.slot.timeMs, 0) /
            answered.length /
            1000
          ).toFixed(1)
        : "0.0";

    const missedQuestions = answered
      .filter((e) => e.slot.outcome !== "correct")
      .map((e) => e.question.formula);
    const skippedIds = skipped.map((s) => s.question.formula.id);

    const breakdownMap = new Map<string, { total: number; correct: number }>();
    for (const e of answered) {
      const ch = e.question.formula.chapter;
      const curr = breakdownMap.get(ch) || { total: 0, correct: 0 };
      curr.total += 1;
      if (e.slot.outcome === "correct") curr.correct += 1;
      breakdownMap.set(ch, curr);
    }

    return {
      total: questions.length,
      answeredCount: answered.length,
      skippedCount: skipped.length,
      skippedIds,
      correct,
      accuracy,
      avgSec,
      missedQuestions,
      breakdown: Array.from(breakdownMap.entries()).map(([chapter, val]) => ({
        chapter,
        ...val,
        pct: Math.round((val.correct / Math.max(1, val.total)) * 100),
      })),
    };
  }, [questions, slotStates]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-8">
          <Sparkles className="mx-auto h-9 w-9 text-[#e2a93b]" />
          <h1 className="mt-4 font-[family-name:var(--font-serif)] text-2xl font-medium text-[#f4f4f0]">
            No cards in this deck
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {modeParam === "mistakes"
              ? "Your Mistake Vault is clear! Any card you mark wrong or miss appears here."
              : modeParam === "starred"
              ? "No starred cards yet. Bookmark cards during any quiz."
              : "Pick a chapter from the dashboard to start revising."}
          </p>
          <Link
            href={backHomeHref}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-4 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Chapters
          </Link>
        </div>
      </div>
    );
  }

  if (quizFinished) {
    const missedIds = summaryStats.missedQuestions.map((m) => m.id);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="animate-reveal rounded-xl border border-white/[0.08] bg-[#111114] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-[#e2a93b]">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-[family-name:var(--font-serif)] text-2xl font-medium text-[#f4f4f0]">
                  Session Summary
                </h1>
                <p className="text-xs text-zinc-400 sm:text-sm tabular-nums">
                  {summaryStats.correct} / {summaryStats.answeredCount} answered
                  correctly
                  {summaryStats.skippedCount > 0 &&
                    ` • ${summaryStats.skippedCount} skipped / unattempted`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setQuizFinished(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.25] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Review Questions
              </button>
              {missedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    router.push(
                      `/quiz?mode=retest&ids=${encodeURIComponent(
                        missedIds.join("||")
                      )}&length=all&timer=${timerLimit}${retestSubjectQuery}`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-400 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Re-test Missed ({missedIds.length})
                </button>
              )}
              {summaryStats.skippedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    router.push(
                      `/quiz?mode=retest&ids=${encodeURIComponent(
                        summaryStats.skippedIds.join("||")
                      )}&length=all&timer=${timerLimit}${retestSubjectQuery}`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Practice Unattempted ({summaryStats.skippedIds.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRunKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f1ea] px-3.5 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Practice Again
              </button>
              <Link
                href={backHomeHref}
                className="inline-flex items-center rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white cursor-pointer"
              >
                Chapters
              </Link>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-white/[0.07] bg-[#0c0c0e] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Accuracy
              </div>
              <div
                className={`mt-1 font-[family-name:var(--font-jetbrains)] text-2xl font-bold tabular-nums ${
                  summaryStats.accuracy >= 80
                    ? "text-emerald-400"
                    : summaryStats.accuracy >= 50
                    ? "text-[#e2a93b]"
                    : "text-rose-400"
                }`}
              >
                {summaryStats.answeredCount > 0
                  ? `${summaryStats.accuracy}%`
                  : "—"}
              </div>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#0c0c0e] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Avg Recall Time
              </div>
              <div className="mt-1 font-[family-name:var(--font-jetbrains)] text-2xl font-bold text-zinc-100 tabular-nums">
                {summaryStats.avgSec}s
              </div>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#0c0c0e] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Missed
              </div>
              <div className="mt-1 font-[family-name:var(--font-jetbrains)] text-2xl font-bold text-rose-400 tabular-nums">
                {missedIds.length}
              </div>
            </div>
          </div>

          {summaryStats.breakdown.length > 0 && (
            <div className="mt-6 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Chapter Breakdown
              </h2>
              {summaryStats.breakdown.map((bd) => (
                <div
                  key={bd.chapter}
                  className="rounded-lg border border-white/[0.07] bg-[#0c0c0e] px-4 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      {bd.chapter}
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains)] text-zinc-400 tabular-nums">
                      {bd.correct}/{bd.total} ({bd.pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${
                        bd.pct >= 80
                          ? "bg-emerald-500"
                          : bd.pct >= 50
                          ? "bg-[#e2a93b]"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${bd.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {summaryStats.missedQuestions.length > 0 && (
            <div className="mt-6 space-y-3">
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Missed Items (Saved to Mistake Vault)
              </h2>
              {summaryStats.missedQuestions.map((formula) => (
                <div
                  key={formula.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-rose-500/25 bg-[#0c0c0e] p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="text-[11px] font-medium text-[#e2a93b]">
                      {formula.chapter} &bull;{" "}
                      <span className="text-zinc-400">{formula.topic}</span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-200">
                      <RichMathText text={formula.question} />
                    </p>
                    <div className="mt-2 rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3 py-2 text-emerald-100">
                      <MathFormula
                        latex={formula.correctFormulaLatex}
                        displayMode
                      />
                    </div>
                  </div>
                  {formula.croppedImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxSrc({
                          src: formula.croppedImage!,
                          caption: `${formula.chapter} — ${formula.topic}`,
                        })
                      }
                      className="shrink-0 overflow-hidden rounded-lg border border-white/[0.15] bg-white p-1 cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={formula.croppedImage}
                        alt={formula.topic}
                        className="h-20 w-32 object-contain"
                      />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <ImageLightbox
          src={lightboxSrc?.src ?? null}
          caption={lightboxSrc?.caption}
          onClose={() => setLightboxSrc(null)}
        />
      </div>
    );
  }

  const completedCount = slotStates.filter(
    (s) => s.outcome !== null && s.outcome !== "skipped"
  ).length;
  const progressPct = Math.round(
    (completedCount / Math.max(1, questions.length)) * 100
  );
  const correctOptIdx = currentQuestion.options.findIndex((o) => o.isCorrect);
  const isPhysicalCard =
    currentQuestion.formula.subject === "Physical Chemistry";
  const hasWideOption = currentQuestion.options.some(
    (opt) => opt.latex.length > 52 || opt.latex.includes("\\text{")
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Top Minimal Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Link
            href={backHomeHref}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Chapters
          </Link>
          <Link
            href={`/chapter?name=${encodeURIComponent(
              currentQuestion.formula.chapter
            )}`}
            title="View all questions in this chapter"
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-[#e2a93b] transition-colors hover:border-amber-400/40 cursor-pointer"
          >
            <span>{currentQuestion.formula.chapter}</span>
            <ArrowUpRight className="h-3 w-3 opacity-80" />
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {timerLimit > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-xs font-semibold tabular-nums ${
                timeLeft <= 5 && currentSlot.stage !== "revealed"
                  ? "animate-pulse border-rose-500/60 bg-rose-500/20 text-rose-300"
                  : "border-white/[0.08] bg-[#111114] text-zinc-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {timeLeft}s
            </span>
          )}

          <span className="rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-xs font-medium text-zinc-300 tabular-nums">
            {currentIdx + 1} / {questions.length}
          </span>

          <button
            type="button"
            onClick={() => setConstantsOpen(true)}
            title="JEE Constants & Logs (C)"
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/45 hover:text-amber-200 cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#e2a93b]" />
            <span className="hidden sm:inline">Constants</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleStar()}
            title="Bookmark (S)"
            className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
              currentQuestion.formula.starred
                ? "border-amber-400/45 bg-amber-400/15 text-[#e2a93b]"
                : "border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-amber-200"
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                currentQuestion.formula.starred
                  ? "fill-[#e2a93b] text-[#e2a93b]"
                  : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => void handleRemoveCurrentQuestion()}
            title="Remove this question from your Vault"
            aria-label="Remove this question from your Vault"
            className="rounded-lg border border-white/[0.08] bg-[#111114] p-1.5 text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void finishAndSaveSession()}
            title="Finish quiz & view summary"
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5 text-[#e2a93b]" />
            <span className="hidden sm:inline">Finish</span>
          </button>
        </div>
      </div>

      {/* Progress Hairline */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-[#e2a93b] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Toggle & Prev/Next Bar */}
      <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#111114] p-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => goToQuestion(currentIdx - 1)}
            title="Previous Question (Left Arrow)"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0c0c0e] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div
            className={`flex flex-1 items-center gap-1 ${
              showAllToggleGrid
                ? "flex-wrap"
                : "overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            }`}
          >
            {questions.map((q, idx) => {
              const st = slotStates[idx] ?? createInitialSlot();
              const isCurrent = idx === currentIdx;
              let pillStyle =
                "border-white/[0.08] bg-[#0c0c0e] text-zinc-500 hover:border-white/[0.2] hover:text-zinc-200";
              if (st.outcome === "correct") {
                pillStyle =
                  "border-emerald-500/40 bg-emerald-500/12 text-emerald-300 hover:border-emerald-400/70";
              } else if (
                st.outcome === "wrong" ||
                st.outcome === "marked_wrong" ||
                st.outcome === "timeout"
              ) {
                pillStyle =
                  "border-rose-500/40 bg-rose-500/12 text-rose-300 hover:border-rose-400/70";
              } else if (st.outcome === "skipped") {
                pillStyle =
                  "border-dashed border-zinc-500/70 bg-[#0c0c0e] text-zinc-400 hover:text-zinc-200";
              }
              if (isCurrent) {
                pillStyle =
                  "border-[#e2a93b] bg-amber-400/18 text-[#f4f4f0] ring-1 ring-[#e2a93b]/70";
              }

              return (
                <button
                  key={q.formula.id}
                  type="button"
                  onClick={() => goToQuestion(idx)}
                  title={`Jump to Question ${idx + 1} (${q.formula.topic})`}
                  className={`h-7 min-w-[28px] shrink-0 rounded-md border px-1.5 font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${pillStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {questions.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllToggleGrid((v) => !v)}
              title="Toggle expanded question selector (G)"
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                showAllToggleGrid
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/[0.08] bg-[#0c0c0e] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleAdvanceNext()}
            title="Next Question (Right Arrow)"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0c0c0e] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white cursor-pointer"
          >
            <span className="hidden sm:inline">
              {currentIdx + 1 >= questions.length ? "Finish" : "Next"}
            </span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Active-Recall Card */}
      <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#111114] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-wider text-zinc-400">
              {currentQuestion.formula.topic}
            </span>
            {currentQuestion.formula.contentKind === "graph" && (
              <span className="rounded bg-amber-400/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-[#e2a93b]">
                Graph / Curve
              </span>
            )}
            {currentQuestion.formula.contentKind === "concept" && (
              <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-sky-300">
                Concept / Exception
              </span>
            )}
            {currentSlot.outcome === "skipped" &&
              currentSlot.stage !== "revealed" && (
                <span className="rounded border border-dashed border-zinc-600 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-400">
                  Skipped earlier
                </span>
              )}
          </div>

          {currentQuestion.formula.inMistakeVault && (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300 tabular-nums">
              <ShieldAlert className="h-3 w-3" />
              Mistake Vault ({currentQuestion.formula.correctStreak}/2)
            </span>
          )}
        </div>

        <h2 className="mt-3.5 font-[family-name:var(--font-serif)] text-xl font-medium leading-relaxed text-[#f4f4f0] sm:text-2xl">
          <RichMathText text={currentQuestion.formula.question} />
        </h2>

        {/* STAGE 1: RECALL PROMPT -> See Options | Mark it Wrong | Skip */}
        {currentSlot.stage === "recall" && (
          <div className="mt-6 rounded-lg border border-white/[0.07] bg-[#0c0c0e] p-4 sm:p-5">
            <p className="text-xs text-zinc-400">
              Try recalling the formula in your head first, then choose how to
              proceed:
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentStage("options")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#f4f1ea] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white sm:flex-initial cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                See Options
                <kbd className="hidden rounded bg-black/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 sm:inline">
                  O
                </kbd>
              </button>

              <button
                type="button"
                onClick={handleMarkWrong}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/12 px-5 py-2.5 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 sm:flex-initial cursor-pointer"
              >
                <XCircle className="h-4 w-4 text-rose-400" />
                Mark it Wrong
                <kbd className="hidden rounded bg-rose-950/80 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                  X
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => void handleSkipQuestion()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white sm:ml-auto cursor-pointer"
              >
                <span>Skip</span>
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2 & 3: 4 OPTIONS */}
        {(currentSlot.stage === "options" ||
          (currentSlot.stage === "revealed" &&
            (currentSlot.outcome === "correct" ||
              currentSlot.outcome === "wrong"))) && (
          <div className="animate-reveal mt-6">
            <div
              className={`grid grid-cols-1 gap-2.5 ${
                hasWideOption ? "" : "sm:grid-cols-2"
              }`}
            >
              {currentQuestion.options.map((opt, idx) => {
                const isRevealed = currentSlot.stage === "revealed";
                const isChosen = currentSlot.selectedIdx === idx;
                const isRight = opt.isCorrect;

                let cardStyle =
                  "border-white/[0.08] bg-[#0c0c0e] hover:border-amber-400/50 hover:bg-[#141418] cursor-pointer";
                let badgeStyle =
                  "border-white/[0.12] bg-[#111114] text-zinc-300";

                if (!isRevealed && isChosen) {
                  cardStyle =
                    "border-amber-400/60 bg-amber-400/10 hover:border-amber-400 cursor-pointer";
                  badgeStyle =
                    "border-amber-400 bg-amber-400 text-[#09090b]";
                } else if (isRevealed) {
                  if (isRight) {
                    cardStyle =
                      "border-emerald-500/70 bg-emerald-500/10 cursor-default";
                    badgeStyle =
                      "border-emerald-400 bg-emerald-500 text-white";
                  } else if (isChosen && !isRight) {
                    cardStyle =
                      "border-rose-500/70 bg-rose-500/10 cursor-default";
                    badgeStyle = "border-rose-400 bg-rose-500 text-white";
                  } else {
                    cardStyle =
                      "border-white/[0.05] bg-[#0c0c0e]/50 opacity-45 cursor-default";
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[60px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${cardStyle}`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-[family-name:var(--font-jetbrains)] text-xs font-bold ${badgeStyle}`}
                      >
                        {opt.label}
                      </span>
                      <div className="min-w-0 flex-1 break-words py-0.5 text-zinc-100">
                        <MathFormula latex={opt.latex} />
                      </div>
                    </div>
                    {isRevealed && isRight && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    )}
                    {isRevealed && isChosen && !isRight && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {currentSlot.stage === "options" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-500">
                  Press{" "}
                  <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                    1–4
                  </kbd>{" "}
                  or{" "}
                  <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                    A–D
                  </kbd>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMarkWrong}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 font-medium text-rose-300 transition-colors hover:bg-rose-500/20 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Mark it Wrong
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSkipQuestion()}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-1.5 font-medium text-zinc-300 transition-colors hover:text-white cursor-pointer"
                  >
                    Skip
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: INSTANT DIRECT ANSWER CARD */}
        {currentSlot.stage === "revealed" && (
          <div className="animate-reveal mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#0c0c0e]">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold ${
                currentSlot.outcome === "correct"
                  ? "border-b border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                  : "border-b border-rose-500/25 bg-rose-500/10 text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2">
                {currentSlot.outcome === "correct" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Correct! Recalled cleanly.</span>
                  </>
                ) : currentSlot.outcome === "marked_wrong" ? (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" />
                    <span>Marked wrong — review the direct answer below.</span>
                  </>
                ) : currentSlot.outcome === "timeout" ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-[#e2a93b]" />
                    <span>Time up — review the direct answer below.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" />
                    <span>
                      Incorrect — real answer is Option{" "}
                      {OPTION_LABELS[correctOptIdx] ?? "A"}.
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {currentSlot.mistakeFeedback && (
                  <span className="font-[family-name:var(--font-jetbrains)] text-[11px] opacity-90">
                    {currentSlot.mistakeFeedback}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleChangeAnswer("options")}
                  title="Unlock and change your answer (Shortcut: R)"
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.15] bg-[#111114] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
                >
                  <PencilLine className="h-3 w-3" />
                  Change Answer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-12">
              <div
                className={
                  currentQuestion.formula.croppedImage
                    ? "md:col-span-7"
                    : "md:col-span-12"
                }
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Real Answer
                </div>
                <div className="mt-2 rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-4 py-3 text-emerald-100">
                  <MathFormula
                    latex={currentQuestion.formula.correctFormulaLatex}
                    displayMode
                  />
                </div>

                {currentQuestion.formula.conditionNote && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-white/[0.07] bg-[#111114] px-3 py-2.5 text-xs leading-relaxed text-zinc-300">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span>
                      <RichMathText
                        text={currentQuestion.formula.conditionNote}
                      />
                    </span>
                  </div>
                )}
              </div>

              {currentQuestion.formula.croppedImage && (
                <div className="md:col-span-5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <FileImage className="h-3.5 w-3.5 text-[#e2a93b]" />
                      {isPhysicalCard ? "Booklet Snippet" : "Eduniti Sheet Snippet"}
                    </span>
                    {currentQuestion.formula.sourcePage && (
                      <span className="font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-500">
                        p.{currentQuestion.formula.sourcePage}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxSrc({
                        src: currentQuestion.formula.croppedImage!,
                        caption: `${currentQuestion.formula.chapter} — ${currentQuestion.formula.topic}`,
                      })
                    }
                    className="group relative mt-2 block w-full overflow-hidden rounded-lg border border-white/[0.15] bg-white p-1.5 transition hover:border-amber-400/70 cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentQuestion.formula.croppedImage}
                      alt={currentQuestion.formula.topic}
                      className="mx-auto max-h-40 w-full object-contain"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-zinc-900/90 px-2 py-0.5 text-[10px] font-medium text-white opacity-85 group-hover:opacity-100">
                      <ZoomIn className="h-3 w-3" />
                      Zoom
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#111114] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => goToQuestion(currentIdx - 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.25] hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <span className="hidden text-xs text-zinc-500 sm:inline">
                  &larr;/&rarr; navigate &bull;{" "}
                  <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                    R
                  </kbd>{" "}
                  change
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleAdvanceNext()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-5 py-2 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
              >
                {currentIdx + 1 >= questions.length
                  ? "Finish Session"
                  : "Next Question"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ImageLightbox
        src={lightboxSrc?.src ?? null}
        caption={lightboxSrc?.caption}
        onClose={() => setLightboxSrc(null)}
      />

      <ConstantsDrawer
        open={constantsOpen}
        onClose={() => setConstantsOpen(false)}
      />
    </div>
  );
}

function QuizRouteWrapper() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();
  return <QuizEngineInner key={key} />;
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12">
          <div className="h-72 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
        </div>
      }
    >
      <QuizRouteWrapper />
    </Suspense>
  );
}
