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
  CheckCircle2,
  Clock,
  Eye,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Star,
  Trophy,
  XCircle,
} from "lucide-react";
import { ChemStructure } from "@/components/ChemStructure";
import { RichMathText } from "@/components/MathFormula";
import {
  db,
  ensureOrganicSeeded,
  isOrganicMastered,
  recordOrganicAttempt,
  saveQuizSession,
  toggleOrganicStar,
} from "@/lib/db";
import type {
  ChapterBreakdownItem,
  OrganicOption,
  OrganicQuestionItem,
  QuizSessionRecord,
} from "@/lib/types";

interface ShuffledOrganicOption {
  label: "A" | "B" | "C" | "D";
  option: OrganicOption;
  isCorrect: boolean;
}

interface PreparedOrganicQuestion {
  item: OrganicQuestionItem;
  options: ShuffledOrganicOption[];
}

type QuestionStage = "recall" | "options" | "revealed";

interface AnsweredResult {
  questionId: string;
  topic: string;
  outcome: "correct" | "wrong" | "timeout" | "marked_wrong" | "skipped";
  selectedIndex: number | null;
  timeMs: number;
}

const OPTION_LABELS: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function OrganicQuizInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const chapterParam = searchParams.get("chapter") || "";
  const topicsParam = searchParams.get("topics") || "";
  const modeParam = (searchParams.get("mode") || "topic") as
    | "topic"
    | "mistakes"
    | "starred"
    | "retest";
  const lengthParam = searchParams.get("length") || "all";
  const timerParam = Number(searchParams.get("timer") || "0");
  const focusParam = searchParams.get("focus") || "all";
  const idsParam = searchParams.get("ids") || "";
  const directParam = searchParams.get("direct") !== "0";

  const timerLimit = timerParam === 25 || timerParam === 45 ? timerParam : 0;

  const [loading, setLoading] = useState(true);
  const [directMcq, setDirectMcq] = useState<boolean>(directParam);
  const [questions, setQuestions] = useState<PreparedOrganicQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [stage, setStage] = useState<QuestionStage>(
    directParam ? "options" : "recall"
  );
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [lastOutcome, setLastOutcome] = useState<
    AnsweredResult["outcome"] | null
  >(null);
  const [timeLeft, setTimeLeft] = useState<number>(timerLimit);
  const [results, setResults] = useState<AnsweredResult[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [mistakeFeedback, setMistakeFeedback] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);

  const questionStartRef = useRef<number>(0);
  const sessionSavedRef = useRef<boolean>(false);

  const loadQuestions = useCallback(async () => {
    await ensureOrganicSeeded();
    const all = await db.organicQuestions.toArray();
    let pool: OrganicQuestionItem[] = [];

    if (idsParam.trim()) {
      const idSet = new Set(idsParam.split("||").filter(Boolean));
      pool = all.filter((q) => idSet.has(q.id));
    } else if (modeParam === "mistakes") {
      pool = all.filter((q) => q.inMistakeVault);
    } else if (modeParam === "starred") {
      pool = all.filter((q) => q.starred);
    } else {
      pool = all.filter((q) => {
        if (chapterParam && q.chapter !== chapterParam) return false;
        if (topicsParam.trim()) {
          const topicSet = new Set(
            topicsParam
              .split("||")
              .map((t) => t.trim())
              .filter(Boolean)
          );
          if (!topicSet.has(q.topic)) return false;
        }
        return true;
      });

      if (focusParam === "unmastered") {
        const unmastered = pool.filter((q) => !isOrganicMastered(q));
        if (unmastered.length > 0) pool = unmastered;
      } else if (focusParam === "pyq") {
        const pyq = pool.filter(
          (q) => q.difficulty === "JEE PYQ" || q.difficulty === "Trap"
        );
        if (pyq.length > 0) pool = pyq;
      }
    }

    const shuffled = shuffleArray(pool);
    const maxLen =
      lengthParam === "all"
        ? shuffled.length
        : Math.max(1, Number(lengthParam) || shuffled.length);
    const chosen = shuffled.slice(0, maxLen);

    return chosen.map((item) => {
      const rawOptions = [
        { option: item.correctOption, isCorrect: true },
        ...item.distractors.slice(0, 3).map((d) => ({
          option: d,
          isCorrect: false,
        })),
      ];
      const mixed = shuffleArray(rawOptions).map((opt, idx) => ({
        label: OPTION_LABELS[idx],
        option: opt.option,
        isCorrect: opt.isCorrect,
      }));
      return { item, options: mixed };
    });
  }, [
    chapterParam,
    focusParam,
    idsParam,
    lengthParam,
    modeParam,
    topicsParam,
  ]);

  useEffect(() => {
    let cancelled = false;
    void loadQuestions().then((prepared) => {
      if (cancelled) return;
      setQuestions(prepared);
      setQuizFinished(false);
      setCurrentIdx(0);
      setStage(directMcq ? "options" : "recall");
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
  }, [directMcq, loadQuestions, runKey, timerLimit]);

  const currentQuestion = questions[currentIdx];

  const finishAndSaveSession = useCallback(
    async (finalResults: AnsweredResult[]) => {
      setQuizFinished(true);
      const answered = finalResults.filter((r) => r.outcome !== "skipped");
      if (!sessionSavedRef.current && answered.length > 0) {
        sessionSavedRef.current = true;
        const totalQuestions = answered.length;
        const correctCount = answered.filter(
          (r) => r.outcome === "correct"
        ).length;
        const avgTimeMs = Math.round(
          answered.reduce((acc, r) => acc + r.timeMs, 0) /
            Math.max(1, totalQuestions)
        );
        const missedIds = answered
          .filter((r) => r.outcome !== "correct")
          .map((r) => r.questionId);

        const bdMap = new Map<string, { total: number; correct: number }>();
        for (const r of answered) {
          const entry = bdMap.get(r.topic) || { total: 0, correct: 0 };
          entry.total += 1;
          if (r.outcome === "correct") entry.correct += 1;
          bdMap.set(r.topic, entry);
        }
        const chapterBreakdown: ChapterBreakdownItem[] = Array.from(
          bdMap.entries()
        ).map(([topic, stats]) => ({
          chapter: `OC: ${topic}`,
          total: stats.total,
          correct: stats.correct,
        }));

        const sessionMode: QuizSessionRecord["mode"] =
          modeParam === "mistakes" ||
          modeParam === "starred" ||
          modeParam === "retest"
            ? modeParam
            : "mix";

        await saveQuizSession({
          id: `oc-session-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 7)}`,
          mode: sessionMode,
          chapters: Array.from(bdMap.keys()).map((t) => `OC: ${t}`),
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
          questionId: currentQuestion.item.id,
          topic: currentQuestion.item.topic,
          outcome,
          selectedIndex: optIndex,
          timeMs: elapsedMs,
        },
      ]);

      const wasInMistakes = currentQuestion.item.inMistakeVault;
      const updated = await recordOrganicAttempt(
        currentQuestion.item.id,
        isCorrect
      );

      if (updated) {
        setQuestions((prev) =>
          prev.map((q, idx) =>
            idx === currentIdx ? { ...q, item: updated } : q
          )
        );
        if (!isCorrect) {
          setMistakeFeedback(
            "Saved to OC Mistake Vault (2 consecutive correct answers clear it)."
          );
        } else if (wasInMistakes && updated.inMistakeVault) {
          setMistakeFeedback(
            `Mistake Vault streak: ${updated.correctStreak}/2 — 1 more right clears it.`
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
      setStage(directMcq ? "options" : "recall");
      setSelectedIdx(null);
      setLastOutcome(null);
      setMistakeFeedback(null);
      setTimeLeft(timerLimit);
      questionStartRef.current = Date.now();
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [
      currentIdx,
      directMcq,
      finishAndSaveSession,
      questions.length,
      results,
      timerLimit,
    ]
  );

  const handleSkipQuestion = useCallback(async () => {
    if (!currentQuestion || stage === "revealed") return;
    const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
    const nextResults: AnsweredResult[] = [
      ...results,
      {
        questionId: currentQuestion.item.id,
        topic: currentQuestion.item.topic,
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
    const nextStar = await toggleOrganicStar(currentQuestion.item.id);
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === currentIdx
          ? { ...q, item: { ...q.item, starred: nextStar } }
          : q
      )
    );
  }, [currentIdx, currentQuestion]);

  // Keyboard shortcuts for desktop users
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (quizFinished || loading || !currentQuestion) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;

      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        void handleToggleStar();
        return;
      }
      if (stage === "recall" && (key === "o" || key === " " || key === "enter")) {
        e.preventDefault();
        setStage("options");
        return;
      }
      if (stage === "options") {
        const map: Record<string, number> = {
          "1": 0,
          a: 0,
          "2": 1,
          b: 1,
          "3": 2,
          c: 2,
          "4": 3,
          d: 3,
        };
        if (key in map && map[key] < currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(map[key]);
        }
        return;
      }
      if (
        stage === "revealed" &&
        (key === "enter" || key === " " || e.key === "ArrowRight")
      ) {
        e.preventDefault();
        void handleAdvanceNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentQuestion,
    handleAdvanceNext,
    handleSelectOption,
    handleToggleStar,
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
        (r) => r.questionId === q.item.id && r.outcome !== "correct"
      )
    );

    const bdMap = new Map<string, { total: number; correct: number }>();
    for (const r of answered) {
      const curr = bdMap.get(r.topic) || { total: 0, correct: 0 };
      curr.total += 1;
      if (r.outcome === "correct") curr.correct += 1;
      bdMap.set(r.topic, curr);
    }

    return {
      answeredCount: answered.length,
      skippedCount: skipped.length,
      correct,
      accuracy,
      avgSec,
      missedQuestions,
      breakdown: Array.from(bdMap.entries()).map(([topic, val]) => ({
        topic,
        ...val,
        pct: Math.round((val.correct / Math.max(1, val.total)) * 100),
      })),
    };
  }, [questions, results]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-3.5 py-8 sm:px-6">
        <div className="h-72 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-7">
          <Sparkles className="mx-auto h-9 w-9 text-emerald-400" />
          <h1 className="mt-4 font-[family-name:var(--font-serif)] text-2xl font-medium text-[#f4f4f0]">
            No Organic questions in this deck
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {modeParam === "mistakes"
              ? "Your Organic Mistake Vault is completely clear!"
              : modeParam === "starred"
              ? "No starred Organic reactions yet."
              : "Adjust your topic or focus filters in Organic Chemistry."}
          </p>
          <Link
            href="/organic"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#f4f1ea] px-4 py-2.5 text-xs font-semibold text-[#09090b] hover:bg-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Organic Vault
          </Link>
        </div>
      </div>
    );
  }

  if (quizFinished) {
    const missedIds = summaryStats.missedQuestions.map((m) => m.item.id);
    return (
      <div className="mx-auto max-w-3xl px-3.5 py-6 sm:px-6 sm:py-8">
        <div className="animate-reveal rounded-xl border border-white/[0.08] bg-[#111114] p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-400">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-[family-name:var(--font-serif)] text-2xl font-medium text-[#f4f4f0]">
                  Organic Drill Summary
                </h1>
                <p className="text-xs text-zinc-400 sm:text-sm tabular-nums">
                  {summaryStats.correct} / {summaryStats.answeredCount} correct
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
                      `/organic/quiz?mode=retest&ids=${encodeURIComponent(
                        missedIds.join("||")
                      )}&length=all&timer=${timerLimit}&direct=${
                        directMcq ? "1" : "0"
                      }`
                    );
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Re-test Missed ({missedIds.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRunKey((k) => k + 1);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#f4f1ea] px-3.5 py-2 text-xs font-semibold text-[#09090b] hover:bg-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Practice Again
              </button>
              <Link
                href="/organic"
                className="inline-flex min-h-[40px] items-center rounded-xl border border-white/[0.1] bg-[#0c0c0e] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Organic Sheet
              </Link>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0e] p-3 sm:p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Accuracy
              </div>
              <div
                className={`mt-1 font-[family-name:var(--font-jetbrains)] text-xl font-bold tabular-nums sm:text-2xl ${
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
            <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0e] p-3 sm:p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Avg Time
              </div>
              <div className="mt-1 font-[family-name:var(--font-jetbrains)] text-xl font-bold text-zinc-100 tabular-nums sm:text-2xl">
                {summaryStats.avgSec}s
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0e] p-3 sm:p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Missed
              </div>
              <div className="mt-1 font-[family-name:var(--font-jetbrains)] text-xl font-bold text-rose-400 tabular-nums sm:text-2xl">
                {missedIds.length}
              </div>
            </div>
          </div>

          {summaryStats.breakdown.length > 0 && (
            <div className="mt-5 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Topic Breakdown
              </h2>
              {summaryStats.breakdown.map((bd) => (
                <div
                  key={bd.topic}
                  className="rounded-xl border border-white/[0.07] bg-[#0c0c0e] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-200">{bd.topic}</span>
                    <span className="shrink-0 font-[family-name:var(--font-jetbrains)] text-zinc-400 tabular-nums">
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
                Missed Reactions (Saved to Mistake Vault)
              </h2>
              {summaryStats.missedQuestions.map(({ item }) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-rose-500/25 bg-[#0c0c0e] p-4"
                >
                  <div className="text-[11px] font-medium text-[#e2a93b]">
                    {item.topic} &bull;{" "}
                    <span className="text-zinc-400">{item.title}</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-200">
                    <RichMathText text={item.question} />
                  </p>
                  <div className="mt-2.5 rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3 py-2.5 text-xs text-emerald-100 sm:text-sm">
                    {item.correctOption.text.trim() && (
                      <RichMathText text={item.correctOption.text} />
                    )}
                    {item.correctOption.structureId && (
                      <div className={item.correctOption.text.trim() ? "mt-2" : ""}>
                        <ChemStructure id={item.correctOption.structureId} compact />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    <RichMathText text={item.mechanismNote} />
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    ((currentIdx + (stage === "revealed" ? 1 : 0)) / questions.length) * 100
  );
  const correctOptIdx = currentQuestion.options.findIndex((o) => o.isCorrect);
  const hasOptionStructures = currentQuestion.options.some(
    (o) => Boolean(o.option.structureId)
  );

  return (
    <div className="mx-auto max-w-3xl px-3.5 pb-24 pt-4 sm:px-6 sm:pt-7">
      {/* Compact Mobile-First Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/organic"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/[0.18] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Organic
          </Link>
          <span className="hidden items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
            <FlaskConical className="h-3 w-3" />
            {currentQuestion.item.topic}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setDirectMcq((v) => {
                const next = !v;
                if (next && stage === "recall") setStage("options");
                return next;
              });
            }}
            className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
              directMcq
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-200"
                : "border-white/[0.08] bg-[#111114] text-zinc-400"
            }`}
            title="Toggle Recall-first vs Direct 4-Option MCQ"
          >
            {directMcq ? "MCQ" : "Recall"}
          </button>

          {timerLimit > 0 && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-[family-name:var(--font-jetbrains)] text-xs font-semibold tabular-nums ${
                timeLeft <= 6 && stage !== "revealed"
                  ? "animate-pulse border-rose-500/60 bg-rose-500/20 text-rose-300"
                  : "border-white/[0.08] bg-[#111114] text-zinc-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {timeLeft}s
            </span>
          )}

          <span className="rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 font-[family-name:var(--font-jetbrains)] text-xs font-medium text-zinc-300 tabular-nums">
            {currentIdx + 1}/{questions.length}
          </span>

          <button
            type="button"
            onClick={() => void handleToggleStar()}
            aria-label="Bookmark question"
            className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
              currentQuestion.item.starred
                ? "border-amber-400/45 bg-amber-400/15 text-[#e2a93b]"
                : "border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-amber-200"
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                currentQuestion.item.starred
                  ? "fill-[#e2a93b] text-[#e2a93b]"
                  : ""
              }`}
            />
          </button>

          {stage !== "revealed" && (
            <button
              type="button"
              onClick={() => void handleSkipQuestion()}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
            >
              <span className="hidden sm:inline">Skip</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Hairline */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-emerald-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#111114] p-4 sm:mt-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-[family-name:var(--font-jetbrains)] uppercase tracking-wider text-emerald-300">
              {currentQuestion.item.title}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold ${
                currentQuestion.item.difficulty === "JEE PYQ"
                  ? "bg-sky-500/15 text-sky-300"
                  : currentQuestion.item.difficulty === "Trap"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-purple-500/15 text-purple-300"
              }`}
            >
              {currentQuestion.item.difficulty}
            </span>
          </div>

          {currentQuestion.item.inMistakeVault && (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300 tabular-nums">
              <ShieldAlert className="h-3 w-3" />
              Mistake ({currentQuestion.item.correctStreak}/2)
            </span>
          )}
        </div>

        <h2 className="mt-3 font-[family-name:var(--font-serif)] text-lg font-medium leading-relaxed text-[#f4f4f0] sm:text-2xl">
          <RichMathText text={currentQuestion.item.question} />
        </h2>

        {currentQuestion.item.questionStructureId && (
          <div className="mt-3.5 flex justify-center sm:justify-start">
            <ChemStructure id={currentQuestion.item.questionStructureId} />
          </div>
        )}

        {/* STAGE 1: RECALL-FIRST PROMPT */}
        {stage === "recall" && (
          <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#0c0c0e] p-4">
            <p className="text-xs text-zinc-400">
              Predict the product / stereochemistry / order in your head first,
              then test yourself against 4 look-alike options:
            </p>
            <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setStage("options")}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#f4f1ea] px-4 py-2.5 text-sm font-semibold text-[#09090b] hover:bg-white cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                See 4 Look-Alike Options
              </button>
              <button
                type="button"
                onClick={handleMarkWrong}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
              >
                <XCircle className="h-4 w-4 text-rose-400" />
                Didn&apos;t Know
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2 & 3: 4 CLOSELY RESEMBLING OPTIONS */}
        {(stage === "options" ||
          (stage === "revealed" &&
            (lastOutcome === "correct" || lastOutcome === "wrong"))) && (
          <div className="animate-reveal mt-5">
            <div
              className={`grid gap-2.5 ${
                hasOptionStructures
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1"
              }`}
            >
              {currentQuestion.options.map((opt, idx) => {
                const isRevealed = stage === "revealed";
                const isChosen = selectedIdx === idx;
                const isRight = opt.isCorrect;

                let cardStyle =
                  "border-white/[0.09] bg-[#0c0c0e] hover:border-amber-400/50 hover:bg-[#141418] active:scale-[0.99] cursor-pointer";
                let badgeStyle =
                  "border-white/[0.14] bg-[#111114] text-zinc-300";

                if (isRevealed) {
                  if (isRight) {
                    cardStyle =
                      "border-emerald-500/75 bg-emerald-500/12 cursor-default";
                    badgeStyle =
                      "border-emerald-400 bg-emerald-500 text-white";
                  } else if (isChosen && !isRight) {
                    cardStyle =
                      "border-rose-500/75 bg-rose-500/12 cursor-default";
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
                    className={`flex min-h-[58px] w-full flex-col justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left transition ${cardStyle}`}
                  >
                    <div className="flex w-full items-start justify-between gap-2.5">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-[family-name:var(--font-jetbrains)] text-xs font-bold ${badgeStyle}`}
                        >
                          {opt.label}
                        </span>
                        {opt.option.text.trim() ? (
                          <div className="min-w-0 flex-1 text-sm leading-relaxed text-zinc-100">
                            <RichMathText text={opt.option.text} />
                          </div>
                        ) : (
                          opt.option.structureId && (
                            <div className="min-w-0 flex-1">
                              <ChemStructure id={opt.option.structureId} compact />
                            </div>
                          )
                        )}
                      </div>
                      {isRevealed && isRight && (
                        <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      {isRevealed && isChosen && !isRight && (
                        <XCircle className="mt-1 h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </div>
                    {opt.option.text.trim() && opt.option.structureId && (
                      <div className="pl-9">
                        <ChemStructure id={opt.option.structureId} compact />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {stage === "options" && (
              <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
                <span className="hidden text-zinc-500 sm:inline">
                  Press{" "}
                  <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                    1–4
                  </kbd>{" "}
                  or{" "}
                  <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                    A–D
                  </kbd>
                </span>
                <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={handleMarkWrong}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 font-medium text-rose-300 hover:bg-rose-500/20 sm:flex-initial cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Don&apos;t Know
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSkipQuestion()}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-1.5 font-medium text-zinc-300 hover:text-white cursor-pointer"
                  >
                    Skip
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: INSTANT MECHANISM & TRAP BREAKDOWN */}
        {stage === "revealed" && (
          <div className="animate-reveal mt-5 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0c0c0e]">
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
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Correct! Trap dodged.</span>
                  </>
                ) : lastOutcome === "marked_wrong" ? (
                  <>
                    <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>Marked for review — check the mechanism below.</span>
                  </>
                ) : lastOutcome === "timeout" ? (
                  <>
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#e2a93b]" />
                    <span>Time up — review the mechanism below.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>
                      Wrong — real answer is Option{" "}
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

            <div className="space-y-3 p-4 sm:p-5">
              {currentQuestion.item.reactionEquation && (
                <div className="overflow-x-auto rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3.5 py-2.5 text-xs text-emerald-100 sm:text-sm">
                  <RichMathText text={currentQuestion.item.reactionEquation} />
                </div>
              )}

              <div className="text-xs leading-relaxed text-zinc-200 sm:text-sm">
                <div className="mb-1 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Mechanism &amp; Why Look-Alikes Fail
                </div>
                <RichMathText text={currentQuestion.item.mechanismNote} />
              </div>

              {currentQuestion.item.trapNote && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-400/25 bg-amber-400/8 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e2a93b]" />
                  <span>
                    <RichMathText text={currentQuestion.item.trapNote} />
                  </span>
                </div>
              )}
            </div>

            <div className="hidden items-center justify-between border-t border-white/[0.08] bg-[#111114] px-4 py-3 sm:flex">
              <span className="text-xs text-zinc-500">
                Press{" "}
                <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                  Enter
                </kbd>{" "}
                or{" "}
                <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-zinc-300">
                  Space
                </kbd>
              </span>
              <button
                type="button"
                onClick={() => void handleAdvanceNext()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f4f1ea] px-5 py-2 text-sm font-semibold text-[#09090b] hover:bg-white cursor-pointer"
              >
                {currentIdx + 1 >= questions.length
                  ? "Finish Drill"
                  : "Next Question"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Thumb-Friendly Bottom Next Button on Mobile */}
      {stage === "revealed" && (
        <div className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.75rem)] max-w-md -translate-x-1/2 sm:hidden">
          <button
            type="button"
            onClick={() => void handleAdvanceNext()}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#f4f1ea] px-5 py-3 text-sm font-semibold text-[#09090b] shadow-2xl active:scale-[0.99] cursor-pointer"
          >
            {currentIdx + 1 >= questions.length
              ? "Finish Organic Drill"
              : `Next Question (${currentIdx + 2}/${questions.length})`}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function OrganicQuizRouteWrapper() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();
  return <OrganicQuizInner key={key} />;
}

export default function OrganicQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-3.5 py-8 sm:px-6">
          <div className="h-72 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
        </div>
      }
    >
      <OrganicQuizRouteWrapper />
    </Suspense>
  );
}
