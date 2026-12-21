"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Beaker,
  BookOpen,
  Calculator,
  CheckSquare,
  Clock,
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
import { ConstantsDrawer } from "@/components/ConstantsDrawer";
import {
  db,
  ensureDatabaseSeeded,
  ensurePhysicalChemSeeded,
  isFormulaMastered,
} from "@/lib/db";
import { useHydrated, useStreakMeta } from "@/lib/hooks";
import {
  PHYSICAL_CHEM_CHAPTERS,
  PHYSICAL_CHEM_CHAPTER_ORDER,
} from "@/lib/physicalChemData";
import type { ClassLevel } from "@/lib/types";

type ClassFilter = "All" | ClassLevel;
type QuizLengthOption = "10" | "20" | "30" | "all";
type TimerOption = 0 | 15 | 30;
type MixFocusOption = "all" | "unmastered";

export default function PhysicalChemistryPage() {
  const router = useRouter();
  const mounted = useHydrated();
  const streak = useStreakMeta();

  const [classFilter, setClassFilter] = useState<ClassFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [quizLength, setQuizLength] = useState<QuizLengthOption>("20");
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(0);
  const [mixFocus, setMixFocus] = useState<MixFocusOption>("all");
  const [constantsOpen, setConstantsOpen] = useState(false);

  useEffect(() => {
    void ensureDatabaseSeeded();
    void ensurePhysicalChemSeeded();
  }, []);

  const allFormulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const formulas = useMemo(
    () =>
      (allFormulas || []).filter((f) => f.subject === "Physical Chemistry"),
    [allFormulas]
  );

  const sessions = useLiveQuery(
    async () =>
      mounted
        ? db.quizSessions.orderBy("completedAt").reverse().limit(16).toArray()
        : [],
    [mounted],
    []
  );

  const chapterSummaries = useMemo<ChapterSummary[]>(() => {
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

    const orderMap = new Map(
      PHYSICAL_CHEM_CHAPTER_ORDER.map((name, i) => [name, i])
    );
    list.sort((a, b) => {
      const idxA = orderMap.get(a.chapter) ?? 999;
      const idxB = orderMap.get(b.chapter) ?? 999;
      if (idxA !== idxB) return idxA - idxB;
      return a.chapter.localeCompare(b.chapter);
    });

    return list;
  }, [formulas, sessions]);

  const upcomingSyllabusChapters = useMemo(() => {
    const activeNames = new Set(chapterSummaries.map((c) => c.chapter));
    return PHYSICAL_CHEM_CHAPTERS.filter((c) => !activeNames.has(c.chapter));
  }, [chapterSummaries]);

  const chapterIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    PHYSICAL_CHEM_CHAPTER_ORDER.forEach((c, i) => map.set(c, i + 1));
    return map;
  }, []);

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

  const totalFormulas = formulas.length;
  const totalMastered = formulas.filter(isFormulaMastered).length;
  const totalMistakes = formulas.filter((f) => f.inMistakeVault).length;
  const totalStarred = formulas.filter((f) => f.starred).length;
  const graphCount = formulas.filter((f) => f.contentKind === "graph").length;

  const selectedPoolCount = useMemo(() => {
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
      subject: "physical",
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
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.18em] text-[#e2a93b]">
            <Beaker className="h-3.5 w-3.5" />
            Physical Chemistry &middot; JEE Main 2027 Syllabus
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#f4f4f0] sm:text-4xl">
            Physical Chemistry Formula &amp; Graph Atlas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Every key formula, slope/intercept graph, and conceptual exception
            curated strictly for JEE Main 2027 — with clean light-paper booklet
            snippets and free question-to-question navigation.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Deleted Gaseous &amp; Solid State Excluded
            </span>
            {mounted && graphCount > 0 && (
              <span className="rounded-md border border-white/[0.08] bg-[#111114] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-zinc-300 tabular-nums">
                {graphCount} Graphs Included
              </span>
            )}
          </div>
        </div>

        {/* Right Telemetry + Action Strip */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#111114] text-xs">
            <div className="px-4 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Cards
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

          <button
            type="button"
            onClick={() => setConstantsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#111114] px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#e2a93b]" />
            Constants &amp; Logs
          </button>

          {mounted && totalStarred > 0 && (
            <Link
              href="/quiz?mode=starred&subject=physical&length=all&timer=0"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/20 cursor-pointer"
            >
              <Star className="h-3.5 w-3.5 fill-[#e2a93b] text-[#e2a93b]" />
              <span className="tabular-nums">Starred ({totalStarred})</span>
            </Link>
          )}

          {mounted && totalMistakes > 0 && (
            <Link
              href="/quiz?mode=mistakes&subject=physical&length=all&timer=0"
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
              disabled={filteredChapters.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <CheckSquare className="h-3.5 w-3.5 text-[#e2a93b]" />
              Mix All
            </button>
            <button
              type="button"
              onClick={() => selectByClass("11th")}
              disabled={class11Chapters.length === 0}
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-2.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white disabled:opacity-40 cursor-pointer"
            >
              Mix 11th
            </button>
            <button
              type="button"
              onClick={() => selectByClass("12th")}
              disabled={class12Chapters.length === 0}
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-2.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white disabled:opacity-40 cursor-pointer"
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
            placeholder="Find chemistry chapter..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#111114] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Chapters Content */}
      {!mounted ? (
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]"
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {chapterSummaries.length > 0 && filteredChapters.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#111114] p-12 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-zinc-500" />
              <p className="mt-3 text-sm text-zinc-300">
                No Physical Chemistry chapters match &ldquo;{searchQuery}&rdquo;.
              </p>
            </div>
          )}

          {class11Chapters.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.07] pb-2.5">
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                  Part I — Class 11th Physical Chemistry
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  {class11Chapters.length} chapters &middot;{" "}
                  {class11FormulaCount} cards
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
                  Part II — Class 12th Physical Chemistry
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  {class12Chapters.length} chapters &middot;{" "}
                  {class12FormulaCount} cards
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
                  Custom Cropped Chemistry Notes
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

          {upcomingSyllabusChapters.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.07] pb-2.5">
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-zinc-300">
                  Syllabus Roadmap ({upcomingSyllabusChapters.length} queued)
                </h2>
                <span className="font-[family-name:var(--font-jetbrains)] text-xs text-zinc-500 tabular-nums">
                  2 chapters per release batch
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingSyllabusChapters.map((meta) => {
                  const num = chapterIndexMap.get(meta.chapter) ?? 1;
                  return (
                    <div
                      key={meta.chapter}
                      className="rounded-xl border border-dashed border-white/[0.09] bg-[#111114]/60 p-4"
                    >
                      <div className="flex items-center justify-between text-[11px] text-zinc-500">
                        <span className="font-[family-name:var(--font-jetbrains)] font-semibold text-zinc-400">
                          {String(num).padStart(2, "0")} &bull; Class{" "}
                          {meta.classLevel}
                        </span>
                        <span className="rounded bg-white/[0.05] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-400">
                          Queued
                        </span>
                      </div>
                      <h3 className="mt-2 font-[family-name:var(--font-serif)] text-lg font-medium text-zinc-200">
                        {meta.chapter}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                        {meta.subtitle}
                      </p>
                    </div>
                  );
                })}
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
                    {selectedPoolCount} cards in pool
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
                {mixFocus === "unmastered" ? "Unmastered Only" : "All Cards"}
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

      <ConstantsDrawer
        open={constantsOpen}
        onClose={() => setConstantsOpen(false)}
      />
    </div>
  );
}
