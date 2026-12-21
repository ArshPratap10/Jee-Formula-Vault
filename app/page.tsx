"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowRight,
  Beaker,
  BookOpen,
  CheckSquare,
  Clock,
  Layers,
  Play,
  Search,
  ShieldAlert,
  Shuffle,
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

  const allFormulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const formulas = useMemo(
    () =>
      (allFormulas || []).filter(
        (f) => (f.subject ?? "Physics") === "Physics"
      ),
    [allFormulas]
  );

  const physicalChemCount = useMemo(
    () =>
      (allFormulas || []).filter((f) => f.subject === "Physical Chemistry")
        .length,
    [allFormulas]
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
          lastAccByChapter.set(
            bd.chapter,
            Math.round((bd.correct / bd.total) * 100)
          );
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

  const chapterIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    chapterSummaries.forEach((c, i) => map.set(c.chapter, i + 1));
    return map;
  }, [chapterSummaries]);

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
      chapterSummaries
        .filter((c) => c.classLevel === lvl)
        .map((c) => c.chapter)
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
      subject: "physics",
    });
    router.push(`/quiz?${params.toString()}`);
  };

  const class11FormulaCount = class11Chapters.reduce(
    (s, c) => s + c.totalCount,
    0
  );
  const class12FormulaCount = class12Chapters.reduce(
    (s, c) => s + c.totalCount,
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-36 pt-7 sm:px-6 lg:pt-10">
      {/* Editorial Compendium Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
        <div>
          <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.18em] text-[#e2a93b]">
            Eduniti Short Notes &middot; Active Recall Compendium
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#f4f4f0] sm:text-4xl">
            JEE Physics Formula Atlas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Click any chapter title to read all of its questions and formulas in
            one go, or launch a rapid active-recall drill.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href="/physical"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/[0.07] px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:border-amber-400/45 hover:bg-amber-400/[0.14] cursor-pointer"
            >
              <Beaker className="h-3.5 w-3.5 text-[#e2a93b]" />
              <span>
                Physical Chemistry Section
                {mounted && physicalChemCount > 0
                  ? ` (${physicalChemCount} cards)`
                  : " (JEE Main 2027)"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Clean Single-Row Telemetry Strip */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#111114] text-xs">
            <div className="px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Formulas
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-zinc-100 tabular-nums">
                {mounted ? totalFormulas : "—"}
              </div>
            </div>
            <div className="px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Mastered
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-emerald-400 tabular-nums">
                {mounted ? totalMastered : "—"}
              </div>
            </div>
            <div className="px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Streak
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-[#e2a93b] tabular-nums">
                {mounted ? `${streak.streakDays}d` : "—"}
              </div>
            </div>
          </div>

          {mounted && totalStarred > 0 && (
            <Link
              href="/quiz?mode=starred&subject=physics&length=all&timer=0"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/20 cursor-pointer"
            >
              <Star className="h-3.5 w-3.5 fill-[#e2a93b] text-[#e2a93b]" />
              <span className="tabular-nums">Starred ({totalStarred})</span>
            </Link>
          )}

          {mounted && totalMistakes > 0 && (
            <Link
              href="/quiz?mode=mistakes&subject=physics&length=all&timer=0"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              <span className="tabular-nums">Mistakes ({totalMistakes})</span>
            </Link>
          )}
        </div>
      </section>

      {/* Filter & Mix Toolbar */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-xl border border-white/[0.08] bg-[#111114] p-1">
            {(["All", "11th", "12th", "Custom"] as ClassFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setClassFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  classFilter === tab
                    ? "bg-[#f4f1ea] font-semibold text-[#09090b]"
                    : "text-zinc-400 hover:text-zinc-100"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
            >
              <CheckSquare className="h-3.5 w-3.5 text-[#e2a93b]" />
              Mix All
            </button>
            <button
              type="button"
              onClick={() => selectByClass("11th")}
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-2.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
            >
              Mix 11th
            </button>
            <button
              type="button"
              onClick={() => selectByClass("12th")}
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-2.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
            >
              Mix 12th
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find chapter..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#111114] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Chapters Content */}
      {!mounted ? (
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]"
            />
          ))}
        </div>
      ) : filteredChapters.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-white/[0.1] bg-[#111114] p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-zinc-500" />
          <p className="mt-3 text-sm text-zinc-300">
            No chapters match &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {class11Chapters.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.07] pb-2.5">
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                  Part I — Class 11th Physics
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  {class11Chapters.length} chapters &middot;{" "}
                  {class11FormulaCount} formulas
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {class11Chapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    index={chapterIndexMap.get(summary.chapter) ?? 1}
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
              <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.07] pb-2.5">
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                  Part II — Class 12th Physics
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  {class12Chapters.length} chapters &middot;{" "}
                  {class12FormulaCount} formulas
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {class12Chapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    index={chapterIndexMap.get(summary.chapter) ?? 1}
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
              <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.07] pb-2.5">
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                  Custom Cropped Notes
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  {customChapters.length} chapters
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {customChapters.map((summary) => (
                  <ChapterCard
                    key={summary.chapter}
                    index={chapterIndexMap.get(summary.chapter) ?? 1}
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

      {/* Floating Bottom Mix Chapters Bar */}
      {selectedChapters.length > 0 && (
        <div className="animate-reveal fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 rounded-xl border border-amber-400/35 bg-[#111114]/95 p-3.5 shadow-2xl backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-[#e2a93b]">
                  <Shuffle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {selectedChapters.length}{" "}
                    {selectedChapters.length === 1 ? "Chapter" : "Chapters"}{" "}
                    Selected
                  </div>
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] text-zinc-400 tabular-nums">
                    {selectedPoolCount} formulas in pool
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedChapters([])}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white lg:hidden cursor-pointer"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Length */}
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
                <Layers className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
                {(["10", "20", "30", "all"] as QuizLengthOption[]).map(
                  (len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setQuizLength(len)}
                      className={`rounded-md px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold transition-colors cursor-pointer ${
                        quizLength === len
                          ? "bg-[#f4f1ea] text-[#09090b]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {len === "all" ? "All" : len}
                    </button>
                  )
                )}
              </div>

              {/* Timer */}
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
                <Clock className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
                {([0, 15, 30] as TimerOption[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setTimerSeconds(sec)}
                    className={`rounded-md px-2 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold transition-colors cursor-pointer ${
                      timerSeconds === sec
                        ? "bg-amber-400/20 text-amber-200"
                        : "text-zinc-400 hover:text-white"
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
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  mixFocus === "unmastered"
                    ? "border-amber-400/45 bg-amber-400/15 text-amber-200"
                    : "border-white/[0.08] bg-[#09090b] text-zinc-400 hover:text-white"
                }`}
              >
                {mixFocus === "unmastered" ? "Unmastered Only" : "All Formulas"}
              </button>

              <button
                type="button"
                disabled={selectedPoolCount === 0}
                onClick={handleLaunchMixedQuiz}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span className="tabular-nums">
                  Start Mix (
                  {quizLength === "all"
                    ? selectedPoolCount
                    : Math.min(Number(quizLength), selectedPoolCount)}
                  )
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedChapters([])}
                className="hidden rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white lg:inline-flex cursor-pointer"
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
