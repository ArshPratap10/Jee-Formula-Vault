"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlertTriangle,
  Atom,
  BookOpen,
  Check,
  Clock,
  Eye,
  EyeOff,
  Layers,
  List,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { RichMathText } from "@/components/MathFormula";
import {
  addCustomInorganicQuestion,
  db,
  deleteInorganicQuestions,
  ensureInorganicSeeded,
  isInorganicMastered,
  recordInorganicAttempt,
  restoreDefaultInorganicDeck,
  toggleInorganicStar,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";
import {
  INORGANIC_CHAPTER_ORDER,
  INORGANIC_TOPIC_ORDER,
} from "@/lib/inorganicData";
import type { InorganicDifficulty } from "@/lib/types";

type QuizLengthOption = "10" | "20" | "all";
type TimerOption = 0 | 25 | 45;
type FocusOption = "all" | "unmastered" | "pyq";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export default function InorganicPage() {
  const router = useRouter();
  const mounted = useHydrated();

  const [selectedChapter, setSelectedChapter] = useState<string>("All");
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [showOptions, setShowOptions] = useState(false);
  const [markedState, setMarkedState] = useState<
    Record<string, "correct" | "wrong">
  >({});

  // Quiz Configurator
  const [quizTopics, setQuizTopics] = useState<string[]>([]);
  const [quizLength, setQuizLength] = useState<QuizLengthOption>("20");
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(0);
  const [quizFocus, setQuizFocus] = useState<FocusOption>("all");
  const [directMcq, setDirectMcq] = useState<boolean>(true);

  // Add Question Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  const [newChapter, setNewChapter] = useState("Ch 1: Periodicity in Properties");
  const [newTopic, setNewTopic] = useState("Custom Trends");
  const [newTitle, setNewTitle] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newTrendSummary, setNewTrendSummary] = useState("");
  const [newCorrect, setNewCorrect] = useState("");
  const [newTrap1, setNewTrap1] = useState("");
  const [newTrap2, setNewTrap2] = useState("");
  const [newTrap3, setNewTrap3] = useState("");
  const [newExplanation, setNewExplanation] = useState("");
  const [newTrapNote, setNewTrapNote] = useState("");
  const [newDifficulty, setNewDifficulty] =
    useState<InorganicDifficulty>("Tricky");

  useEffect(() => {
    void ensureInorganicSeeded();
  }, []);

  const allQuestions = useLiveQuery(
    async () => (mounted ? db.inorganicQuestions.toArray() : []),
    [mounted],
    []
  );

  const chapters = useMemo(() => {
    const set = new Set<string>();
    for (const q of allQuestions || []) set.add(q.chapter);
    const orderMap = new Map(INORGANIC_CHAPTER_ORDER.map((c, i) => [c, i]));
    return Array.from(set).sort((a, b) => {
      const ia = orderMap.get(a) ?? 999;
      const ib = orderMap.get(b) ?? 999;
      return ia !== ib ? ia - ib : a.localeCompare(b);
    });
  }, [allQuestions]);

  const handleSelectChapter = (chapter: string) => {
    setSelectedChapter(chapter);
    setSelectedTopic("All");
    setQuizTopics([]);
  };

  const topicsWithCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of allQuestions || []) {
      if (selectedChapter !== "All" && q.chapter !== selectedChapter) continue;
      counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
    }
    const orderMap = new Map(INORGANIC_TOPIC_ORDER.map((t, i) => [t, i]));
    return Array.from(counts.entries()).sort((a, b) => {
      const ia = orderMap.get(a[0]) ?? 999;
      const ib = orderMap.get(b[0]) ?? 999;
      return ia !== ib ? ia - ib : a[0].localeCompare(b[0]);
    });
  }, [allQuestions, selectedChapter]);

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = (allQuestions || []).filter((q) => {
      if (selectedChapter !== "All" && q.chapter !== selectedChapter) {
        return false;
      }
      if (selectedTopic !== "All" && q.topic !== selectedTopic) return false;
      if (!query) return true;
      const hay =
        `${q.title} ${q.topic} ${q.question} ${q.explanationNote} ${q.trapNote}`.toLowerCase();
      return hay.includes(query);
    });
    return list.sort((a, b) => a.createdAt - b.createdAt);
  }, [allQuestions, searchQuery, selectedChapter, selectedTopic]);

  const totalCount = allQuestions?.length ?? 0;
  const masteredCount = allQuestions?.filter(isInorganicMastered).length ?? 0;
  const mistakeCount = allQuestions?.filter((q) => q.inMistakeVault).length ?? 0;
  const starredCount = allQuestions?.filter((q) => q.starred).length ?? 0;

  const quizPoolCount = useMemo(() => {
    if (!allQuestions) return 0;
    const topicSet = new Set(quizTopics);
    return allQuestions.filter((q) => {
      if (selectedChapter !== "All" && q.chapter !== selectedChapter) {
        return false;
      }
      if (topicSet.size > 0 && !topicSet.has(q.topic)) return false;
      if (quizFocus === "unmastered" && isInorganicMastered(q)) return false;
      if (
        quizFocus === "pyq" &&
        q.difficulty !== "JEE PYQ" &&
        q.difficulty !== "Trap"
      ) {
        return false;
      }
      return true;
    }).length;
  }, [allQuestions, quizFocus, quizTopics, selectedChapter]);

  const toggleQuizTopic = (topic: string) => {
    setQuizTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleStartQuiz = () => {
    if (quizPoolCount === 0) return;
    const params = new URLSearchParams({
      length: quizLength,
      timer: String(timerSeconds),
      focus: quizFocus,
      mode: "topic",
      direct: directMcq ? "1" : "0",
    });
    if (selectedChapter !== "All") {
      params.set("chapter", selectedChapter);
    }
    if (quizTopics.length > 0) {
      params.set("topics", quizTopics.join("||"));
    }
    router.push(`/inorganic/quiz?${params.toString()}`);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelfMark = async (id: string, isCorrect: boolean) => {
    await recordInorganicAttempt(id, isCorrect);
    setMarkedState((prev) => ({
      ...prev,
      [id]: isCorrect ? "correct" : "wrong",
    }));
    setRevealedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleRestoreDefaults = async () => {
    const added = await restoreDefaultInorganicDeck();
    setRestoreMsg(
      added > 0
        ? `Restored ${added} Inorganic Chemistry cards across all seeded chapters.`
        : "All seeded Inorganic Chemistry cards are already present."
    );
    window.setTimeout(() => setRestoreMsg(null), 4000);
  };

  const handleSaveCustomQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newCorrect.trim()) return;
    await addCustomInorganicQuestion({
      chapter: newChapter,
      topic: newTopic,
      title: newTitle || "Custom IOC Concept",
      question: newQuestion,
      trendSummary: newTrendSummary,
      correctOption: newCorrect,
      distractors: [
        newTrap1 || "Swapped order trap",
        newTrap2 || "Period/group exception trap",
        newTrap3 || "Incorrect oxidation state rule",
      ],
      explanationNote:
        newExplanation || "Review the periodic trend and shielding rule.",
      trapNote: newTrapNote || "Compare the four look-alike options carefully.",
      difficulty: newDifficulty,
    });
    setNewTitle("");
    setNewQuestion("");
    setNewTrendSummary("");
    setNewCorrect("");
    setNewTrap1("");
    setNewTrap2("");
    setNewTrap3("");
    setNewExplanation("");
    setNewTrapNote("");
    setShowAddModal(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-3.5 pb-24 pt-5 sm:px-6 sm:pt-8">
      {/* Mobile-First Header */}
      <section className="border-b border-white/[0.08] pb-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.16em] text-sky-400">
              <Atom className="h-3.5 w-3.5" />
              Inorganic Chemistry &middot; Trends &amp; Exceptions Drill
            </p>
            <h1 className="mt-1.5 font-[family-name:var(--font-serif)] text-2xl font-medium tracking-tight text-[#f4f4f0] sm:text-4xl">
              IOC Trends, d &amp; f Block &amp; Active Recall
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
              Built from your IOC notes (Ch 1 Periodicity &amp; Ch 2 d and f Block).
              Every MCQ uses look-alike inequality flips, E&deg; traps, and exception swaps.
            </p>
          </div>

          <div className="grid grid-cols-4 divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#111114] text-center sm:text-left">
            <div className="px-3 py-2 sm:px-4">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Cards
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-zinc-100 tabular-nums">
                {mounted ? totalCount : "—"}
              </div>
            </div>
            <div className="px-3 py-2 sm:px-4">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Mastered
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-emerald-400 tabular-nums">
                {mounted ? masteredCount : "—"}
              </div>
            </div>
            <div className="px-3 py-2 sm:px-4">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Mistakes
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-rose-400 tabular-nums">
                {mounted ? mistakeCount : "—"}
              </div>
            </div>
            <div className="px-3 py-2 sm:px-4">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Starred
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-jetbrains)] text-sm font-semibold text-[#e2a93b] tabular-nums">
                {mounted ? starredCount : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Thumb-friendly Quick Action Row */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            disabled={!mounted || quizPoolCount === 0}
            onClick={handleStartQuiz}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f4f1ea] px-4 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-40 sm:col-span-1 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span className="tabular-nums">
              Start Hard Quiz (
              {quizLength === "all"
                ? quizPoolCount
                : Math.min(Number(quizLength), quizPoolCount)}
              )
            </span>
          </button>

          <Link
            href={`/inorganic/quiz?mode=mistakes&length=all&timer=0&direct=${
              directMcq ? "1" : "0"
            }`}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              mistakeCount > 0
                ? "border-rose-500/40 bg-rose-500/12 text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                : "pointer-events-none border-white/[0.07] bg-[#111114] text-zinc-600"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
            <span className="tabular-nums">Mistakes ({mistakeCount})</span>
          </Link>

          <Link
            href={`/inorganic/quiz?mode=starred&length=all&timer=0&direct=${
              directMcq ? "1" : "0"
            }`}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              starredCount > 0
                ? "border-amber-400/40 bg-amber-400/12 text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                : "pointer-events-none border-white/[0.07] bg-[#111114] text-zinc-600"
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-[#e2a93b] text-[#e2a93b]" />
            <span className="tabular-nums">Starred ({starredCount})</span>
          </Link>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/20 sm:col-span-1 sm:ml-auto cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Question
          </button>
        </div>
      </section>

      {/* Quiz Configurator */}
      <section className="mt-4 rounded-xl border border-white/[0.08] bg-[#111114] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-[family-name:var(--font-jetbrains)] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Configure IOC Quiz Deck
          </span>
          {quizTopics.length > 0 && (
            <button
              type="button"
              onClick={() => setQuizTopics([])}
              className="text-xs font-medium text-[#e2a93b] hover:underline cursor-pointer"
            >
              Clear topic selection ({quizTopics.length})
            </button>
          )}
        </div>

        {chapters.length > 1 && (
          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => handleSelectChapter("All")}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedChapter === "All"
                  ? "border-[#e2a93b]/60 bg-[#e2a93b]/15 text-[#f4d084]"
                  : "border-white/[0.08] bg-[#0c0c0e] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200"
              }`}
            >
              All Chapters ({totalCount})
            </button>
            {chapters.map((ch) => {
              const chCount = (allQuestions || []).filter((q) => q.chapter === ch).length;
              const active = selectedChapter === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleSelectChapter(ch)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#e2a93b]/60 bg-[#e2a93b]/15 text-[#f4d084]"
                      : "border-white/[0.08] bg-[#0c0c0e] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200"
                  }`}
                >
                  {ch} ({chCount})
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          {topicsWithCounts.map(([topic, count]) => {
            const active = quizTopics.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                onClick={() => toggleQuizTopic(topic)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-sky-400/55 bg-sky-400/15 text-sky-100"
                    : "border-white/[0.08] bg-[#0c0c0e] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200"
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                    active
                      ? "border-sky-400 bg-sky-400 text-[#09090b]"
                      : "border-white/20"
                  }`}
                >
                  {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                <span>{topic}</span>
                <span className="font-[family-name:var(--font-jetbrains)] text-[10px] opacity-70 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
            <Layers className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
            {(["10", "20", "all"] as QuizLengthOption[]).map((len) => (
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
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
            <Clock className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
            {([0, 25, 45] as TimerOption[]).map((sec) => (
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

          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090b] p-1">
            {(
              [
                ["all", "All"],
                ["unmastered", "Unmastered"],
                ["pyq", "PYQ & Traps"],
              ] as Array<[FocusOption, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setQuizFocus(val)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  quizFocus === val
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDirectMcq((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
              directMcq
                ? "border-sky-500/40 bg-sky-500/12 text-sky-200"
                : "border-white/[0.08] bg-[#09090b] text-zinc-400"
            }`}
          >
            {directMcq ? "Direct 4-Option MCQ" : "Recall-First Mode"}
          </button>
        </div>
      </section>

      {/* Revision Sheet */}
      <section className="mt-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
            IOC Trends &amp; Exceptions Revision Sheet
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {chapters.length > 1 && (
              <select
                value={selectedChapter}
                onChange={(e) => handleSelectChapter(e.target.value)}
                className="rounded-lg border border-white/[0.1] bg-[#111114] px-2.5 py-1.5 text-xs text-zinc-200 cursor-pointer"
              >
                <option value="All">All Chapters</option>
                {chapters.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => {
                setHideAnswers((v) => !v);
                setRevealedIds(new Set());
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                hideAnswers
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.18]"
              }`}
            >
              {hideAnswers ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Show All Answers
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide Answers
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showOptions
                  ? "border-white/30 bg-white/[0.1] text-white"
                  : "border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.18]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              {showOptions ? "Hide Options" : "Show 4 Options"}
            </button>

            <button
              type="button"
              onClick={() => void handleRestoreDefaults()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white cursor-pointer"
              title="Restore default Chapter 1 IOC cards"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Sync
            </button>
          </div>
        </div>

        {restoreMsg && (
          <div className="mt-3 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-xs font-medium text-emerald-200">
            {restoreMsg}
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trend, element, oxide..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#111114] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-sky-400/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => setSelectedTopic("All")}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                selectedTopic === "All"
                  ? "bg-[#f4f1ea] text-[#09090b]"
                  : "border border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              All ({totalCount})
            </button>
            {topicsWithCounts.map(([topic, count]) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedTopic === topic
                    ? "bg-[#f4f1ea] text-[#09090b]"
                    : "border border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {topic} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        {!mounted ? (
          <div className="mt-5 space-y-3.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]"
              />
            ))}
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-white/[0.1] bg-[#111114] p-10 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 text-sm text-zinc-300">
              No IOC cards match your filter.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {filteredQuestions.map((item, idx) => {
              const isHidden = hideAnswers && !revealedIds.has(item.id);
              const mastered = isInorganicMastered(item);
              const marked = markedState[item.id];
              const allOpts = [item.correctOption, ...item.distractors];

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors sm:p-5 ${
                    item.inMistakeVault
                      ? "border-rose-500/35 bg-[#111114]"
                      : "border-white/[0.08] bg-[#111114] hover:border-white/[0.14]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-[family-name:var(--font-jetbrains)] font-semibold text-[#e2a93b] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded bg-white/[0.06] px-2 py-0.5 font-medium text-zinc-300">
                        {item.topic}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold ${
                          item.difficulty === "JEE PYQ"
                            ? "bg-sky-500/15 text-sky-300"
                            : item.difficulty === "Trap"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-purple-500/15 text-purple-300"
                        }`}
                      >
                        {item.difficulty}
                      </span>
                      {item.pageRef && (
                        <span className="font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-500">
                          {item.pageRef}
                        </span>
                      )}
                      {mastered && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-emerald-300">
                          Mastered
                        </span>
                      )}
                      {item.inMistakeVault && (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-rose-300">
                          <ShieldAlert className="h-3 w-3" />
                          Mistake ({item.correctStreak}/2)
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void toggleInorganicStar(item.id)}
                        aria-label="Bookmark IOC card"
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                          item.starred
                            ? "text-[#e2a93b]"
                            : "text-zinc-500 hover:text-zinc-200"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            item.starred ? "fill-[#e2a93b] text-[#e2a93b]" : ""
                          }`}
                        />
                      </button>
                      {!item.isDefaultSample && (
                        <button
                          type="button"
                          onClick={() => void deleteInorganicQuestions([item.id])}
                          aria-label="Delete custom IOC question"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-sky-300/90">
                    {item.title}
                  </div>
                  <h3 className="mt-1 text-[15px] leading-relaxed text-[#f4f4f0] sm:text-base">
                    <RichMathText text={item.question} />
                  </h3>

                  {/* Answer & Explanation Box */}
                  <div
                    onClick={() => {
                      if (hideAnswers) toggleReveal(item.id);
                    }}
                    className={`relative mt-3.5 overflow-hidden rounded-xl border p-3.5 transition-colors sm:p-4 ${
                      hideAnswers ? "cursor-pointer" : ""
                    } ${
                      isHidden
                        ? "border-white/[0.1] bg-[#0c0c0e] hover:border-sky-400/40"
                        : "border-sky-500/25 bg-sky-950/12"
                    }`}
                  >
                    <div
                      className={
                        isHidden ? "select-none opacity-0" : "opacity-100"
                      }
                    >
                      {item.trendSummary && (
                        <div className="mb-2.5 overflow-x-auto rounded-lg border border-white/[0.07] bg-[#09090b] px-3 py-2 text-xs text-zinc-200 sm:text-sm">
                          <RichMathText text={item.trendSummary} />
                        </div>
                      )}

                      <div className="text-sm font-medium text-sky-100">
                        <span className="mr-1.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-wider text-sky-400">
                          Ans:
                        </span>
                        <RichMathText text={item.correctOption} />
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                        <RichMathText text={item.explanationNote} />
                      </p>

                      {item.trapNote && (
                        <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-400/25 bg-amber-400/8 px-3 py-2 text-xs text-amber-100">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e2a93b]" />
                          <span>
                            <RichMathText text={item.trapNote} />
                          </span>
                        </div>
                      )}
                    </div>

                    {isHidden && (
                      <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs font-medium text-sky-200">
                        <Eye className="h-4 w-4" />
                        Tap to reveal trend &amp; trap
                      </div>
                    )}
                  </div>

                  {showOptions && (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {allOpts.map((optText, oIdx) => (
                        <div
                          key={oIdx}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                            oIdx === 0 && !isHidden
                              ? "border-emerald-500/35 bg-emerald-950/15 text-emerald-100"
                              : "border-white/[0.06] bg-[#0c0c0e] text-zinc-300"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-zinc-500">
                            {OPTION_LETTERS[oIdx]}
                          </span>
                          <div className="min-w-0 flex-1 leading-relaxed">
                            <RichMathText text={optText} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {hideAnswers && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSelfMark(item.id, true)}
                        className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:flex-initial cursor-pointer ${
                          marked === "correct"
                            ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                            : "border-white/[0.08] bg-[#0c0c0e] text-zinc-300 hover:border-emerald-500/40"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Got it
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSelfMark(item.id, false)}
                        className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:flex-initial cursor-pointer ${
                          marked === "wrong"
                            ? "border-rose-500/50 bg-rose-500/20 text-rose-200"
                            : "border-white/[0.08] bg-[#0c0c0e] text-zinc-300 hover:border-rose-500/40"
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Mark Wrong
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Custom IOC Question Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleSaveCustomQuestion}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-white/[0.12] bg-[#111114] p-5 shadow-2xl sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" />
                <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                  Add IOC Trend / Exception
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Chapter
                  </label>
                  <input
                    value={newChapter}
                    onChange={(e) => setNewChapter(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Topic
                  </label>
                  <input
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Title
                  </label>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                    placeholder="e.g., VSEPR Shape Trap"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Tag
                  </label>
                  <select
                    value={newDifficulty}
                    onChange={(e) =>
                      setNewDifficulty(e.target.value as InorganicDifficulty)
                    }
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                  >
                    <option value="Tricky">Tricky</option>
                    <option value="Trap">Trap</option>
                    <option value="JEE PYQ">JEE PYQ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400">
                  Question Prompt * (supports $LaTeX$)
                </label>
                <textarea
                  required
                  rows={2}
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400">
                  Trend / Rule Summary (optional)
                </label>
                <input
                  value={newTrendSummary}
                  onChange={(e) => setNewTrendSummary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-sky-300">
                  Correct Answer *
                </label>
                <input
                  required
                  value={newCorrect}
                  onChange={(e) => setNewCorrect(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-sky-500/35 bg-[#0c0c0e] px-3 py-2 text-xs text-sky-100"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-rose-300">
                  3 Look-Alike Distractor Options
                </label>
                <input
                  value={newTrap1}
                  onChange={(e) => setNewTrap1(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200"
                  placeholder="Distractor 1"
                />
                <input
                  value={newTrap2}
                  onChange={(e) => setNewTrap2(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200"
                  placeholder="Distractor 2"
                />
                <input
                  value={newTrap3}
                  onChange={(e) => setNewTrap3(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200"
                  placeholder="Distractor 3"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400">
                  Explanation
                </label>
                <textarea
                  rows={2}
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-amber-300">
                  Short Trap / Mnemonic
                </label>
                <input
                  value={newTrapNote}
                  onChange={(e) => setNewTrapNote(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-amber-100"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-4 py-2 text-xs font-medium text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] hover:bg-white cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Save to IOC Vault
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
