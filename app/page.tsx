"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  CheckSquare,
  Clock,
  Flame,
  Layers,
  Play,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { ChapterCard, type ChapterSummary } from "@/components/ChapterCard";
import { db, ensureDatabaseSeeded, isFormulaMastered } from "@/lib/db";
import { useHydrated, useStreakMeta } from "@/lib/hooks";
import { CHAPTER_ORDER } from "@/lib/sampleData";
import type { ClassLevel } from "@/lib/types";

type ClassFilter = "All" | ClassLevel;
type QuizLengthOption = "10" | "20" | "30" | "all";
type TimerOption = 0 | 15 | 30;
type MixFocusOption = "all" | "unmastered";

export default function DashboardPage() {
  const router = useRouter();
  const mounted = useHydrated();
  const streak = useStreakMeta();

  const [classFilter, setClassFilter] = useState<ClassFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [quizLength, setQuizLength] = useState<QuizLengthOption>("20");
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(0);
  const [mixFocus, setMixFocus] = useState<MixFocusOption>("all");

  useEffect(() => {
    void ensureDatabaseSeeded();
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const sessions = useLiveQuery(
    async () =>
      mounted
        ? db.quizSessions.orderBy("completedAt").reverse().limit(12).toArray()
        : [],
    [mounted],
    []
  );

  const chapterSummaries = useMemo<ChapterSummary[]>(() => {
    if (!formulas || formulas.length === 0) return [];
    const grouped = new Map<
      string,
      {
        classLevel: ClassLevel;
        totalCount: number;
        masteredCount: number;
        mistakeCount: number;
        starredCount: number;
        seenSum: number;
        correctSum: number;
      }
    >();

    for (const f of formulas) {
      const existing = grouped.get(f.chapter);
      const mastered = isFormulaMastered(f) ? 1 : 0;
      const mistake = f.inMistakeVault ? 1 : 0;
      const starred = f.starred ? 1 : 0;

      if (!existing) {
        grouped.set(f.chapter, {
          classLevel: f.classLevel,
          totalCount: 1,
          masteredCount: mastered,
          mistakeCount: mistake,
          starredCount: starred,
          seenSum: f.timesSeen || 0,
          correctSum: f.timesCorrect || 0,
        });
      } else {
        existing.totalCount += 1;
        existing.masteredCount += mastered;
        existing.mistakeCount += mistake;
        existing.starredCount += starred;
        existing.seenSum += f.timesSeen || 0;
        existing.correctSum += f.timesCorrect || 0;
      }
    }

    const lastAccByChapter = new Map<string, number>();
    for (const s of sessions || []) {
      for (const bd of s.chapterBreakdown || []) {
        if (!lastAccByChapter.has(bd.chapter) && bd.total > 0) {
          lastAccByChapter.set(bd.chapter, Math.round((bd.correct / bd.total) * 100));
        }
      }
    }

    const list: ChapterSummary[] = [];
    for (const [chapter, stats] of grouped.entries()) {
      const fallbackAcc =
        stats.seenSum > 0
          ? Math.round((stats.correctSum / stats.seenSum) * 100)
          : null;
      list.push({
        chapter,
        classLevel: stats.classLevel,
        totalCount: stats.totalCount,
        masteredCount: stats.masteredCount,
        mistakeCount: stats.mistakeCount,
        starredCount: stats.starredCount,
        lastAccuracy: lastAccByChapter.get(chapter) ?? fallbackAcc,
      });
    }

    const orderMap = new Map(CHAPTER_ORDER.map((name, i) => [name, i]));
    list.sort((a, b) => {
      const idxA = orderMap.get(a.chapter) ?? 999;
      const idxB = orderMap.get(b.chapter) ?? 999;
      if (idxA !== idxB) return idxA - idxB;
      return a.chapter.localeCompare(b.chapter);
    });

    return list;
  }, [formulas, sessions]);

  const filteredChapters = useMemo(() => {
    return chapterSummaries.filter((c) => {
      if (classFilter !== "All" && c.classLevel !== classFilter) return false;
      if (
        searchQuery.trim() &&
        !c.chapter.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [chapterSummaries, classFilter, searchQuery]);

  const class11Chapters = useMemo(
    () => filteredChapters.filter((c) => c.classLevel === "11th"),
    [filteredChapters]
  );
  const class12Chapters = useMemo(
    () => filteredChapters.filter((c) => c.classLevel === "12th"),
    [filteredChapters]
  );
  const customChapters = useMemo(
    () => filteredChapters.filter((c) => c.classLevel === "Custom"),
    [filteredChapters]
  );

  const totalFormulas = formulas?.length ?? 0;
  const totalMastered = formulas?.filter(isFormulaMastered).length ?? 0;
  const totalMistakes = formulas?.filter((f) => f.inMistakeVault).length ?? 0;
  const totalStarred = formulas?.filter((f) => f.starred).length ?? 0;

  const selectedPoolCount = useMemo(() => {
    if (!formulas) return 0;
    const set = new Set(selectedChapters);
    return formulas.filter((f) => {
      if (!set.has(f.chapter)) return false;
      if (mixFocus === "unmastered") return !isFormulaMastered(f);
      return true;
    }).length;
  }, [formulas, selectedChapters, mixFocus]);

  const toggleChapter = (chapter: string) => {
    setSelectedChapters((prev) =>
      prev.includes(chapter)
        ? prev.filter((c) => c !== chapter)
        : [...prev, chapter]
    );
  };

  const selectAllVisible = () => {
    setSelectedChapters(filteredChapters.map((c) => c.chapter));
  };

  const selectByClass = (lvl: ClassLevel) => {
    setSelectedChapters(
      chapterSummaries.filter((c) => c.classLevel === lvl).map((c) => c.chapter)
    );
  };

  const handleLaunchMixedQuiz = () => {
    if (selectedChapters.length === 0) return;
    const params = new URLSearchParams({
      chapters: selectedChapters.join("||"),
      length: quizLength,
      timer: String(timerSeconds),
      mode: "mix",
      focus: mixFocus,
    });
    router.push(`/quiz?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-36 pt-6 sm:px-6 lg:pt-8">
      {/* Compact Study Telemetry Header */}
      <section className="flex flex-col justify-between gap-5 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Eduniti Class 11th &amp; 12th Short Notes
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Physics Formula Revision
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Recall first, check options only if needed, or mark wrong for instant verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0f1522] px-3 py-2 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-slate-400">Mastered</span>
            <strong className="font-[family-name:var(--font-jetbrains)] text-white">
              {mounted ? `${totalMastered}/${totalFormulas}` : "—"}
            </strong>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0f1522] px-3 py-2 text-xs">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-slate-400">Streak</span>
            <strong className="font-[family-name:var(--font-jetbrains)] text-white">
              {mounted ? `${streak.streakDays}d` : "—"}
            </strong>
          </div>

          {mounted && totalStarred > 0 && (
            <Link
              href="/quiz?mode=starred&length=all&timer=0"
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Quiz Starred ({totalStarred})
            </Link>
          )}

          {mounted && totalMistakes > 0 && (
            <Link
              href="/quiz?mode=mistakes&length=all&timer=0"
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              Drill Mistakes ({totalMistakes})
            </Link>
          )}
        </div>
      </section>

      {/* Filter & Mix Toolbar */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0f1522] p-1">
            {(["All", "11th", "12th", "Custom"] as ClassFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setClassFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  classFilter === tab
                    ? "bg-indigo-500 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab === "All"
                  ? "All"
                  : tab === "Custom"
                  ? "Custom"
                  : `Class ${tab}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={selectAllVisible}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0f1522] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
            >
              <CheckSquare className="h-3.5 w-3.5 text-indigo-400" />
              Mix All
            </button>
            <button
              type="button"
              onClick={() => selectByClass("11th")}
              className="rounded-xl border border-slate-800 bg-[#0f1522] px-2.5 py-2 text-xs font-medium text-sky-300 transition hover:border-sky-500/50"
            >
              Mix 11th
            </button>
            <button
              type="button"
              onClick={() => selectByClass("12th")}
              className="rounded-xl border border-slate-800 bg-[#0f1522] px-2.5 py-2 text-xs font-medium text-indigo-300 transition hover:border-indigo-500/50"
            >
              Mix 12th
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter chapters..."
            className="w-full rounded-xl border border-slate-800 bg-[#0f1522] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Chapters Content */}
      {!mounted ? (
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-slate-800/80 bg-[#0f1522]"
            />
          ))}
        </div>
      ) : filteredChapters.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-[#0f1522]/60 p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm text-slate-300">
            No chapters match &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {class11Chapters.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-space)] text-sm font-bold uppercase tracking-wider text-sky-400">
                  Class 11th Physics ({class11Chapters.length} chapters)
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {class11Chapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    summary={summary}
                    isSelectedForMix={selectedChapters.includes(summary.chapter)}
                    onToggleMix={toggleChapter}
                  />
                ))}
              </div>
            </section>
          )}

          {class12Chapters.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-space)] text-sm font-bold uppercase tracking-wider text-indigo-400">
                  Class 12th Physics ({class12Chapters.length} chapters)
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {class12Chapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    summary={summary}
                    isSelectedForMix={selectedChapters.includes(summary.chapter)}
                    onToggleMix={toggleChapter}
                  />
                ))}
              </div>
            </section>
          )}

          {customChapters.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-space)] text-sm font-bold uppercase tracking-wider text-amber-400">
                  Custom Cropped Notes ({customChapters.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {customChapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    summary={summary}
                    isSelectedForMix={selectedChapters.includes(summary.chapter)}
                    onToggleMix={toggleChapter}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Floating Bottom Mix Chapters Bar (appears cleanly when >=1 chapter is checked) */}
      {selectedChapters.length > 0 && (
        <div className="animate-reveal fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 rounded-2xl border border-indigo-500/40 bg-[#0d1322]/95 p-3.5 shadow-2xl backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <Shuffle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {selectedChapters.length}{" "}
                    {selectedChapters.length === 1 ? "Chapter" : "Chapters"} Selected
                  </div>
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] text-slate-400">
                    {selectedPoolCount} formulas in pool
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedChapters([])}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Length */}
              <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
                <Layers className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
                {(["10", "20", "30", "all"] as QuizLengthOption[]).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setQuizLength(len)}
                    className={`rounded-lg px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold transition ${
                      quizLength === len
                        ? "bg-indigo-500 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {len === "all" ? "All" : len}
                  </button>
                ))}
              </div>

              {/* Timer */}
              <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
                <Clock className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
                {([0, 15, 30] as TimerOption[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setTimerSeconds(sec)}
                    className={`rounded-lg px-2 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold transition ${
                      timerSeconds === sec
                        ? "bg-sky-500/25 text-sky-200"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {sec === 0 ? "Off" : `${sec}s`}
                  </button>
                ))}
              </div>

              {/* Focus */}
              <button
                type="button"
                onClick={() =>
                  setMixFocus((f) => (f === "all" ? "unmastered" : "all"))
                }
                className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  mixFocus === "unmastered"
                    ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                    : "border-slate-800 bg-slate-950/80 text-slate-400 hover:text-white"
                }`}
              >
                {mixFocus === "unmastered" ? "Unmastered Only" : "All Formulas"}
              </button>

              <button
                type="button"
                disabled={selectedPoolCount === 0}
                onClick={handleLaunchMixedQuiz}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Start Mix (
                {quizLength === "all"
                  ? selectedPoolCount
                  : Math.min(Number(quizLength), selectedPoolCount)}
                )
              </button>

              <button
                type="button"
                onClick={() => setSelectedChapters([])}
                className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
                title="Clear selected chapters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
