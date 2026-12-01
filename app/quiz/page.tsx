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
  CheckCircle2,
  Clock,
  Eye,
  FileImage,
  Info,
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
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula, RichMathText } from "@/components/MathFormula";
import {
  db,
  deleteFormulas,
  ensureDatabaseSeeded,
  isFormulaMastered,
  recordFormulaAttempt,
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

interface AnsweredResult {
  formulaId: string;
  chapter: string;
  outcome: "correct" | "wrong" | "timeout" | "marked_wrong" | "skipped";
  selectedIndex: number | null;
  timeMs: number;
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
  const modeParam = (searchParams.get("mode") || "chapter") as QuizSessionRecord["mode"];
  const lengthParam = searchParams.get("length") || "all";
  const timerParam = Number(searchParams.get("timer") || "0");
  const focusParam = searchParams.get("focus") || "all";
  const idsParam = searchParams.get("ids") || "";

  const timerLimit = timerParam === 15 || timerParam === 30 ? timerParam : 0;

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [stage, setStage] = useState<QuestionStage>("recall");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [lastOutcome, setLastOutcome] = useState<AnsweredResult["outcome"] | null>(
    null
  );
  const [timeLeft, setTimeLeft] = useState<number>(timerLimit);
  const [results, setResults] = useState<AnsweredResult[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [mistakeFeedback, setMistakeFeedback] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [runKey, setRunKey] = useState(0);

  const questionStartRef = useRef<number>(0);
  const sessionSavedRef = useRef<boolean>(false);

  const loadQuizQuestions = useCallback(async () => {
    await ensureDatabaseSeeded();
    const all = await db.formulas.toArray();
    let pool: FormulaItem[] = [];

    if (idsParam.trim()) {
      const idSet = new Set(idsParam.split("||").filter(Boolean));
      pool = all.filter((f) => idSet.has(f.id));
    } else if (modeParam === "mistakes") {
      pool = all.filter((f) => f.inMistakeVault);
    } else if (modeParam === "starred") {
      pool = all.filter((f) => f.starred);
    } else if (chaptersParam.trim()) {
      const chapterSet = new Set(
        chaptersParam
          .split("||")
          .map((c) => c.trim())
          .filter(Boolean)
      );
      pool = all.filter((f) => chapterSet.has(f.chapter));
      if (focusParam === "unmastered") {
        const unmastered = pool.filter((f) => !isFormulaMastered(f));
        if (unmastered.length > 0) pool = unmastered;
      }
    } else {
      pool = all;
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
  }, [chaptersParam, focusParam, idsParam, lengthParam, modeParam]);

  useEffect(() => {
    let cancelled = false;
    void loadQuizQuestions().then((prepared) => {
      if (cancelled) return;
      setQuestions(prepared);
      setQuizFinished(false);
      setCurrentIdx(0);
      setStage("recall");
      setSelectedIdx(null);
      setLastOutcome(null);
      setResults([]);
      setMistakeFeedback(null);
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

  const finishAndSaveSession = useCallback(
    async (finalResults: AnsweredResult[]) => {
      setQuizFinished(true);
      const answered = finalResults.filter((r) => r.outcome !== "skipped");
      if (!sessionSavedRef.current && answered.length > 0) {
        sessionSavedRef.current = true;
        const totalQuestions = answered.length;
        const correctCount = answered.filter((r) => r.outcome === "correct").length;
        const avgTimeMs = Math.round(
          answered.reduce((acc, r) => acc + r.timeMs, 0) /
            Math.max(1, totalQuestions)
        );
        const missedIds = answered
          .filter((r) => r.outcome !== "correct")
          .map((r) => r.formulaId);

        const bdMap = new Map<string, { total: number; correct: number }>();
        for (const r of answered) {
          const entry = bdMap.get(r.chapter) || { total: 0, correct: 0 };
          entry.total += 1;
          if (r.outcome === "correct") entry.correct += 1;
          bdMap.set(r.chapter, entry);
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
          accuracy: Math.round((correctCount / Math.max(1, totalQuestions)) * 100),
          avgTimeMs,
          timerSeconds: timerLimit,
          missedIds,
          chapterBreakdown,
          completedAt: Date.now(),
        });
      }
    },
    [modeParam, timerLimit]
  );

  const commitOutcome = useCallback(
    async (
      optIndex: number | null,
      outcome: Exclude<AnsweredResult["outcome"], "skipped">
    ) => {
      if (!currentQuestion || stage === "revealed") return;

      const elapsedMs = Math.max(250, Date.now() - questionStartRef.current);
      const isCorrect = outcome === "correct";

      setSelectedIdx(optIndex);
      setLastOutcome(outcome);
      setStage("revealed");

      setResults((prev) => [
        ...prev,
        {
          formulaId: currentQuestion.formula.id,
          chapter: currentQuestion.formula.chapter,
          outcome,
          selectedIndex: optIndex,
          timeMs: elapsedMs,
        },
      ]);

      const wasInMistakes = currentQuestion.formula.inMistakeVault;
      const updated = await recordFormulaAttempt(
        currentQuestion.formula.id,
        isCorrect
      );

      if (updated) {
        setQuestions((prev) =>
          prev.map((q, idx) =>
            idx === currentIdx ? { ...q, formula: updated } : q
          )
        );
        if (!isCorrect) {
          setMistakeFeedback(
            "Added to Mistake Vault (recall correctly twice in a row to clear)."
          );
        } else if (wasInMistakes && updated.inMistakeVault) {
          setMistakeFeedback(
            `Mistake Vault streak: ${updated.correctStreak}/2 — 1 more consecutive correct clears it.`
          );
        } else if (wasInMistakes && !updated.inMistakeVault) {
          setMistakeFeedback("2/2 streak reached — cleared from Mistake Vault!");
        } else {
          setMistakeFeedback(null);
        }
      }
    },
    [currentIdx, currentQuestion, stage]
  );

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (!currentQuestion || stage !== "options") return;
      const isRight = Boolean(currentQuestion.options[optIndex]?.isCorrect);
      void commitOutcome(optIndex, isRight ? "correct" : "wrong");
    },
    [commitOutcome, currentQuestion, stage]
  );

  const handleMarkWrong = useCallback(() => {
    if (!currentQuestion || stage === "revealed") return;
    void commitOutcome(null, "marked_wrong");
  }, [commitOutcome, currentQuestion, stage]);

  const handleAdvanceNext = useCallback(
    async (overrideResults?: AnsweredResult[]) => {
      const currentList = overrideResults ?? results;
      if (currentIdx + 1 >= questions.length) {
        await finishAndSaveSession(currentList);
        return;
      }
      setCurrentIdx((i) => i + 1);
      setStage("recall");
      setSelectedIdx(null);
      setLastOutcome(null);
      setMistakeFeedback(null);
      setTimeLeft(timerLimit);
      questionStartRef.current = Date.now();
    },
    [currentIdx, finishAndSaveSession, questions.length, results, timerLimit]
  );

  const handleSkipQuestion = useCallback(async () => {
    if (!currentQuestion || stage === "revealed") return;
    const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
    const nextResults: AnsweredResult[] = [
      ...results,
      {
        formulaId: currentQuestion.formula.id,
        chapter: currentQuestion.formula.chapter,
        outcome: "skipped",
        selectedIndex: null,
        timeMs: elapsedMs,
      },
    ];
    setResults(nextResults);
    await handleAdvanceNext(nextResults);
  }, [currentQuestion, handleAdvanceNext, results, stage]);

  // Countdown timer
  useEffect(() => {
    if (
      loading ||
      quizFinished ||
      !currentQuestion ||
      timerLimit === 0 ||
      stage === "revealed"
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
  }, [commitOutcome, currentQuestion, loading, quizFinished, stage, timerLimit]);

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
    const nextResults = results.filter((r) => r.formulaId !== removedId);
    setQuestions(nextQuestions);
    setResults(nextResults);
    if (nextQuestions.length === 0) {
      return;
    }
    if (currentIdx >= nextQuestions.length) {
      await finishAndSaveSession(nextResults);
      return;
    }
    setStage("recall");
    setSelectedIdx(null);
    setLastOutcome(null);
    setMistakeFeedback(null);
    setTimeLeft(timerLimit);
    questionStartRef.current = Date.now();
  }, [
    currentIdx,
    currentQuestion,
    finishAndSaveSession,
    questions,
    results,
    timerLimit,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxSrc || quizFinished || loading || !currentQuestion) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;

      const key = e.key.toLowerCase();

      if (key === "s") {
        e.preventDefault();
        void handleToggleStar();
        return;
      }

      if (stage === "recall") {
        if (key === "o" || key === " " || key === "enter") {
          e.preventDefault();
          setStage("options");
        } else if (key === "x") {
          e.preventDefault();
          handleMarkWrong();
        } else if (key === "k" || e.key === "ArrowRight") {
          e.preventDefault();
          void handleSkipQuestion();
        }
        return;
      }

      if (stage === "options") {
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
        } else if (key === "k" || e.key === "ArrowRight") {
          e.preventDefault();
          void handleSkipQuestion();
        }
        return;
      }

      if (stage === "revealed" && (key === "enter" || key === " " || e.key === "ArrowRight")) {
        e.preventDefault();
        void handleAdvanceNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentQuestion,
    handleAdvanceNext,
    handleMarkWrong,
    handleSelectOption,
    handleSkipQuestion,
    handleToggleStar,
    lightboxSrc,
    loading,
    quizFinished,
    stage,
  ]);

  const summaryStats = useMemo(() => {
    const answered = results.filter((r) => r.outcome !== "skipped");
    const skipped = results.filter((r) => r.outcome === "skipped");
    const correct = answered.filter((r) => r.outcome === "correct").length;
    const accuracy =
      answered.length > 0 ? Math.round((correct / answered.length) * 100) : 0;
    const avgSec =
      answered.length > 0
        ? (
            answered.reduce((s, r) => s + r.timeMs, 0) /
            answered.length /
            1000
          ).toFixed(1)
        : "0.0";

    const missedQuestions = questions.filter((q) =>
      answered.some(
        (r) => r.formulaId === q.formula.id && r.outcome !== "correct"
      )
    );
    const skippedIds = skipped.map((s) => s.formulaId);

    const breakdownMap = new Map<string, { total: number; correct: number }>();
    for (const r of answered) {
      const curr = breakdownMap.get(r.chapter) || { total: 0, correct: 0 };
      curr.total += 1;
      if (r.outcome === "correct") curr.correct += 1;
      breakdownMap.set(r.chapter, curr);
    }

    return {
      total: results.length,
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
  }, [questions, results]);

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
            No formulas in this deck
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {modeParam === "mistakes"
              ? "Your Mistake Vault is clear! Any formula you mark wrong or miss appears here."
              : modeParam === "starred"
              ? "No starred formulas yet. Bookmark formulas during any quiz."
              : "Pick a chapter from the dashboard to start revising."}
          </p>
          <Link
            href="/"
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
    const missedIds = summaryStats.missedQuestions.map((m) => m.formula.id);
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
                  {summaryStats.correct} / {summaryStats.answeredCount} answered correctly
                  {summaryStats.skippedCount > 0 &&
                    ` • ${summaryStats.skippedCount} skipped`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {missedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    router.push(
                      `/quiz?mode=retest&ids=${encodeURIComponent(
                        missedIds.join("||")
                      )}&length=all&timer=${timerLimit}`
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
                      )}&length=all&timer=${timerLimit}`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Practice Skipped ({summaryStats.skippedIds.length})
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
                href="/"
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
                Missed Formulas (Saved to Mistake Vault)
              </h2>
              {summaryStats.missedQuestions.map(({ formula }) => (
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
                      <MathFormula latex={formula.correctFormulaLatex} displayMode />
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

  const progressPct = Math.round(
    ((currentIdx + (stage === "revealed" ? 1 : 0)) / questions.length) * 100
  );
  const correctOptIdx = currentQuestion.options.findIndex((o) => o.isCorrect);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Top Minimal Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Link
            href="/"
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

        <div className="flex items-center gap-2">
          {timerLimit > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-xs font-semibold tabular-nums ${
                timeLeft <= 5 && stage !== "revealed"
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

          {stage !== "revealed" && (
            <button
              type="button"
              onClick={() => void handleSkipQuestion()}
              title="Skip to next question without answering (Shortcut: K)"
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
            >
              <span>Skip</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Hairline */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-[#e2a93b] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Active-Recall Card */}
      <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#111114] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-wider text-zinc-400">
            {currentQuestion.formula.topic}
          </span>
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
        {stage === "recall" && (
          <div className="mt-6 rounded-lg border border-white/[0.07] bg-[#0c0c0e] p-4 sm:p-5">
            <p className="text-xs text-zinc-400">
              Try recalling the formula in your head first, then choose how to proceed:
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setStage("options")}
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
                <span>Skip / Next</span>
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2 & 3: 4 OPTIONS */}
        {(stage === "options" ||
          (stage === "revealed" &&
            (lastOutcome === "correct" || lastOutcome === "wrong"))) && (
          <div className="animate-reveal mt-6">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const isRevealed = stage === "revealed";
                const isChosen = selectedIdx === idx;
                const isRight = opt.isCorrect;

                let cardStyle =
                  "border-white/[0.08] bg-[#0c0c0e] hover:border-amber-400/50 hover:bg-[#141418] cursor-pointer";
                let badgeStyle =
                  "border-white/[0.12] bg-[#111114] text-zinc-300";

                if (isRevealed) {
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
                    className={`flex min-h-[72px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${cardStyle}`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-[family-name:var(--font-jetbrains)] text-xs font-bold ${badgeStyle}`}
                      >
                        {opt.label}
                      </span>
                      <div className="min-w-0 flex-1 overflow-x-auto py-0.5 text-zinc-100">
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

            {stage === "options" && (
              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-500">
                  Press <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">1–4</kbd> or <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">A–D</kbd>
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
        {stage === "revealed" && (
          <div className="animate-reveal mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#0c0c0e]">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold ${
                lastOutcome === "correct"
                  ? "border-b border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                  : "border-b border-rose-500/25 bg-rose-500/10 text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2">
                {lastOutcome === "correct" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Correct! Formula recalled cleanly.</span>
                  </>
                ) : lastOutcome === "marked_wrong" ? (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" />
                    <span>Marked wrong — review the direct answer below.</span>
                  </>
                ) : lastOutcome === "timeout" ? (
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

              {mistakeFeedback && (
                <span className="font-[family-name:var(--font-jetbrains)] text-[11px] opacity-90">
                  {mistakeFeedback}
                </span>
              )}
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
                  Real Formula Answer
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
                      <RichMathText text={currentQuestion.formula.conditionNote} />
                    </span>
                  </div>
                )}
              </div>

              {currentQuestion.formula.croppedImage && (
                <div className="md:col-span-5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <FileImage className="h-3.5 w-3.5 text-[#e2a93b]" />
                      Eduniti Sheet Snippet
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

            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#111114] px-4 py-3">
              <span className="text-xs text-zinc-500">
                Press <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">Enter</kbd> or <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">Space</kbd>
              </span>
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
