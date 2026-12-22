"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  CheckSquare,
  Columns2,
  Eye,
  EyeOff,
  FileImage,
  Info,
  List,
  Play,
  Rows3,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { BulkRemoveBar } from "@/components/BulkRemoveBar";
import { ConstantsDrawer } from "@/components/ConstantsDrawer";
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula, RichMathText } from "@/components/MathFormula";
import {
  db,
  deleteFormulas,
  ensureDatabaseSeeded,
  ensurePhysicalChemSeeded,
  isFormulaMastered,
  recordFormulaAttempt,
  restoreFormulas,
  toggleFormulaStar,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";
import { PHYSICAL_CHEM_CHAPTER_ORDER } from "@/lib/physicalChemData";
import { CHAPTER_ORDER } from "@/lib/sampleData";
import type { FormulaContentKind, FormulaItem } from "@/lib/types";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function ChapterSheetInner({ chapterName }: { chapterName: string }) {
  const mounted = useHydrated();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [kindFilter, setKindFilter] = useState<"all" | FormulaContentKind>("all");
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [showOptions, setShowOptions] = useState(false);
  const [showSnippets, setShowSnippets] = useState(true);
  const [layoutMode, setLayoutMode] = useState<"sheet" | "grid">("sheet");
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [markedState, setMarkedState] = useState<
    Record<string, "correct" | "wrong">
  >({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deletedBackup, setDeletedBackup] = useState<FormulaItem[]>([]);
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

  const chapterFormulas = useMemo(() => {
    const items = (allFormulas || []).filter(
      (f) => f.chapter === chapterName
    );
    items.sort((a, b) => {
      const pa = a.sourcePage ?? 0;
      const pb = b.sourcePage ?? 0;
      if (pa !== pb) return pa - pb;
      return a.id.localeCompare(b.id);
    });
    return items;
  }, [allFormulas, chapterName]);

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of chapterFormulas) {
      counts.set(f.topic, (counts.get(f.topic) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [chapterFormulas]);

  const kindCounts = useMemo(() => {
    let formula = 0;
    let graph = 0;
    let concept = 0;
    for (const f of chapterFormulas) {
      const k = f.contentKind ?? "formula";
      if (k === "graph") graph += 1;
      else if (k === "concept") concept += 1;
      else formula += 1;
    }
    return { formula, graph, concept };
  }, [chapterFormulas]);

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chapterFormulas.filter((f) => {
      if (kindFilter !== "all" && (f.contentKind ?? "formula") !== kindFilter) {
        return false;
      }
      if (selectedTopic !== "All" && f.topic !== selectedTopic) return false;
      if (!q) return true;
      return `${f.topic} ${f.question} ${f.conditionNote}`
        .toLowerCase()
        .includes(q);
    });
  }, [chapterFormulas, kindFilter, searchQuery, selectedTopic]);

  const isPhysicalChem =
    (chapterFormulas[0]?.subject ?? "Physics") === "Physical Chemistry";
  const backHref = isPhysicalChem ? "/physical" : "/";
  const backLabel = isPhysicalChem ? "Physical Chemistry" : "All Chapters";
  const chapterIndex = isPhysicalChem
    ? PHYSICAL_CHEM_CHAPTER_ORDER.indexOf(chapterName)
    : CHAPTER_ORDER.indexOf(chapterName);
  const classLevel = chapterFormulas[0]?.classLevel ?? "11th";
  const masteredCount = chapterFormulas.filter(isFormulaMastered).length;
  const mistakeCount = chapterFormulas.filter((f) => f.inMistakeVault).length;
  const unmasteredCount = chapterFormulas.length - masteredCount;
  const masteryPct =
    chapterFormulas.length > 0
      ? Math.round((masteredCount / chapterFormulas.length) * 100)
      : 0;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelfMark = async (id: string, isCorrect: boolean) => {
    await recordFormulaAttempt(id, isCorrect);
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

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleRemoveIds = async (ids: string[]) => {
    const idSet = new Set(ids);
    const removed = chapterFormulas.filter((f) => idSet.has(f.id));
    if (removed.length === 0) return;
    await deleteFormulas(ids);
    setDeletedBackup(removed);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handleUndoDelete = async () => {
    if (deletedBackup.length === 0) return;
    await restoreFormulas(deletedBackup);
    setDeletedBackup([]);
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!chapterName || chapterFormulas.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <BookOpen className="mx-auto h-9 w-9 text-zinc-500" />
        <h1 className="mt-4 font-[family-name:var(--font-serif)] text-2xl font-medium text-white">
          Chapter Not Found
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          No formulas were found for &ldquo;{chapterName || "Unknown"}&rdquo;.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] transition hover:bg-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Chapters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pt-8">
      {/* Breadcrumb & Chapter Masthead */}
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-400">
              {chapterIndex >= 0 && (
                <span className="font-[family-name:var(--font-jetbrains)] font-semibold text-[#e2a93b]">
                  {String(chapterIndex + 1).padStart(2, "0")}
                </span>
              )}
              <span className="text-zinc-700">/</span>
              <span className="uppercase tracking-widest text-zinc-400">
                {classLevel === "Custom"
                  ? "Custom Sheet"
                  : isPhysicalChem
                  ? `Class ${classLevel} Physical Chemistry`
                  : `Class ${classLevel} Physics`}
              </span>
              <span className="text-zinc-700">&bull;</span>
              <span className="font-[family-name:var(--font-jetbrains)] tabular-nums text-zinc-300">
                {chapterFormulas.length} questions
              </span>
            </div>

            <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#f4f4f0] sm:text-4xl">
              {chapterName}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-[#e2a93b] transition-all duration-300"
                    style={{ width: `${masteryPct}%` }}
                  />
                </div>
                <span className="font-[family-name:var(--font-jetbrains)] tabular-nums text-zinc-300">
                  {masteredCount}/{chapterFormulas.length} mastered ({masteryPct}%)
                </span>
              </div>
              {mistakeCount > 0 && (
                <span className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains)] text-rose-300 tabular-nums">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {mistakeCount} in Mistake Vault
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/quiz?chapters=${encodeURIComponent(
                chapterName
              )}&length=all&timer=0&mode=chapter`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-4 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Practice Quiz ({chapterFormulas.length})
            </Link>

            {unmasteredCount > 0 && unmasteredCount < chapterFormulas.length && (
              <Link
                href={`/quiz?chapters=${encodeURIComponent(
                  chapterName
                )}&length=all&timer=0&mode=mix&focus=unmastered`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#111114] px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.22] hover:text-white cursor-pointer"
              >
                Drill Unmastered ({unmasteredCount})
              </Link>
            )}

            {mistakeCount > 0 && (
              <Link
                href={`/quiz?chapters=${encodeURIComponent(
                  chapterName
                )}&mode=mistakes&length=all&timer=0`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 cursor-pointer"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                Mistakes ({mistakeCount})
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Sheet Study Controls */}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#111114] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within chapter..."
            className="w-full rounded-lg border border-white/[0.08] bg-[#09090b] py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setHideAnswers((v) => !v);
              setRevealedIds(new Set());
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              hideAnswers
                ? "border-amber-400/45 bg-amber-400/15 text-amber-200"
                : "border-white/[0.08] bg-[#09090b] text-zinc-300 hover:border-white/[0.16] hover:text-white"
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
                Hide Answers (Recall)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              showOptions
                ? "border-white/30 bg-white/[0.1] text-white"
                : "border-white/[0.08] bg-[#09090b] text-zinc-300 hover:border-white/[0.16] hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            {showOptions ? "Hide A-D Options" : "Show A-D Options"}
          </button>

          <button
            type="button"
            onClick={() => setConstantsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#09090b] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#e2a93b]" />
            Constants
          </button>

          <button
            type="button"
            onClick={() => setShowSnippets((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              showSnippets
                ? "border-white/20 bg-white/[0.06] text-zinc-100"
                : "border-white/[0.08] bg-[#09090b] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <FileImage className="h-3.5 w-3.5" />
            Snippets
          </button>

          <button
            type="button"
            onClick={() => {
              if (selectedIds.size > 0) {
                setSelectedIds(new Set());
              } else {
                setSelectedIds(new Set(filteredFormulas.map((f) => f.id)));
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedIds.size > 0
                ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
                : "border-white/[0.08] bg-[#09090b] text-zinc-300 hover:border-white/[0.16] hover:text-white"
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            {selectedIds.size > 0
              ? `Selected (${selectedIds.size})`
              : "Select All"}
          </button>

          <div className="hidden items-center rounded-lg border border-white/[0.08] bg-[#09090b] p-0.5 md:flex">
            <button
              type="button"
              onClick={() => setLayoutMode("sheet")}
              title="Single-column reading sheet"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                layoutMode === "sheet"
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" />
              Sheet
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              title="Two-column overview"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                layoutMode === "grid"
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              2-Col
            </button>
          </div>
        </div>
      </div>

      {/* Content Kind Filter Strip (Formulas / Graphs / Concepts) */}
      {(kindCounts.graph > 0 || kindCounts.concept > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: `All (${chapterFormulas.length})` },
              { id: "formula", label: `Formulas (${kindCounts.formula})` },
              { id: "graph", label: `Graphs (${kindCounts.graph})` },
              { id: "concept", label: `Concepts (${kindCounts.concept})` },
            ] as Array<{ id: "all" | FormulaContentKind; label: string }>
          )
            .filter(
              (chip) =>
                chip.id === "all" ||
                (chip.id === "formula" && kindCounts.formula > 0) ||
                (chip.id === "graph" && kindCounts.graph > 0) ||
                (chip.id === "concept" && kindCounts.concept > 0)
            )
            .map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setKindFilter(chip.id)}
                className={`rounded-md px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] font-medium transition-colors cursor-pointer ${
                  kindFilter === chip.id
                    ? "border border-amber-400/50 bg-amber-400/15 text-amber-200"
                    : "border border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {chip.label}
              </button>
            ))}
        </div>
      )}

      {/* Topic Filter Strip */}
      {topics.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTopic("All")}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              selectedTopic === "All"
                ? "bg-[#f4f1ea] text-[#09090b]"
                : "border border-white/[0.07] bg-[#111114] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            All Topics ({chapterFormulas.length})
          </button>
          {topics.map(([topic, count]) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                selectedTopic === topic
                  ? "bg-[#f4f1ea] text-[#09090b]"
                  : "border border-white/[0.07] bg-[#111114] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {topic} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Complete Chapter Questions List */}
      {filteredFormulas.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-white/[0.1] bg-[#111114] p-12 text-center">
          <p className="text-sm text-zinc-400">
            No formulas match your filter.
          </p>
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-4 ${
            layoutMode === "grid" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {filteredFormulas.map((item, idx) => {
            const isHidden = hideAnswers && !revealedIds.has(item.id);
            const allOpts = [item.correctFormulaLatex, ...item.distractorsLatex];
            const mastered = isFormulaMastered(item);
            const marked = markedState[item.id];
            const isSelected = selectedIds.has(item.id);

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? "border-rose-500/50 bg-[#181114]"
                    : item.inMistakeVault
                    ? "border-rose-500/30 bg-[#111114]"
                    : "border-white/[0.08] bg-[#111114] hover:border-white/[0.14]"
                }`}
              >
                {/* Row header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      aria-label={
                        isSelected
                          ? `Deselect ${item.topic}`
                          : `Select ${item.topic} for removal`
                      }
                      title="Select question to remove"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                        isSelected
                          ? "border-rose-400 bg-rose-500 text-white"
                          : "border-white/[0.18] bg-[#09090b] text-transparent hover:border-white/[0.4]"
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.75]" />
                    </button>
                    <span className="font-[family-name:var(--font-jetbrains)] font-semibold text-[#e2a93b] tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-zinc-700">/</span>
                    <span className="font-medium text-zinc-300">
                      {item.topic}
                    </span>
                    {item.contentKind === "graph" && (
                      <span className="rounded bg-amber-400/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-[#e2a93b]">
                        Graph
                      </span>
                    )}
                    {item.contentKind === "concept" && (
                      <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-sky-300">
                        Key Concept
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
                    {item.sourcePage && (
                      <span className="font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-500">
                        p.{item.sourcePage}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void toggleFormulaStar(item.id)}
                      aria-label="Star formula"
                      className={`rounded-md p-1.5 transition-colors cursor-pointer ${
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
                    <button
                      type="button"
                      onClick={() => void handleRemoveIds([item.id])}
                      aria-label={`Remove ${item.topic}`}
                      title="Remove question"
                      className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Main body: Formula & Snippet */}
                <div
                  className={`mt-3 grid gap-4 ${
                    showSnippets && item.croppedImage && layoutMode === "sheet"
                      ? "grid-cols-1 md:grid-cols-12 md:items-start"
                      : "grid-cols-1"
                  }`}
                >
                  <div
                    className={
                      showSnippets && item.croppedImage && layoutMode === "sheet"
                        ? "md:col-span-8"
                        : ""
                    }
                  >
                    <h2 className="text-[15px] font-medium leading-relaxed text-[#f4f4f0] sm:text-base">
                      <RichMathText text={item.question} />
                    </h2>

                    {/* Formula Reveal Well */}
                    <div
                      onClick={() => {
                        if (hideAnswers) toggleReveal(item.id);
                      }}
                      className={`relative mt-3.5 overflow-hidden rounded-lg border px-4 py-3 transition-colors ${
                        hideAnswers ? "cursor-pointer" : ""
                      } ${
                        isHidden
                          ? "border-white/[0.1] bg-[#0c0c0e] hover:border-amber-400/40"
                          : "border-emerald-500/25 bg-emerald-950/15 text-emerald-100"
                      }`}
                    >
                      <div
                        className={`transition duration-200 ${
                          isHidden ? "select-none opacity-0" : "opacity-100"
                        }`}
                      >
                        <MathFormula
                          latex={item.correctFormulaLatex}
                          displayMode
                        />
                      </div>

                      {isHidden && (
                        <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs font-medium text-amber-200">
                          <Eye className="h-3.5 w-3.5" />
                          Click to reveal formula
                        </div>
                      )}
                    </div>

                    {!isHidden && item.conditionNote && (
                      <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-400">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                        <span>
                          <RichMathText text={item.conditionNote} />
                        </span>
                      </p>
                    )}

                    {/* Optional MCQ Traps View */}
                    {showOptions && (
                      <div
                        className={`mt-3 grid grid-cols-1 gap-2 ${
                          allOpts.some(
                            (o) => o.length > 52 || o.includes("\\text{")
                          )
                            ? ""
                            : "sm:grid-cols-2"
                        }`}
                      >
                        {allOpts.map((optLatex, oIdx) => (
                          <div
                            key={oIdx}
                            className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                              oIdx === 0 && !isHidden
                                ? "border-emerald-500/35 bg-emerald-950/15 text-emerald-100"
                                : "border-white/[0.06] bg-[#0c0c0e] text-zinc-300"
                            }`}
                          >
                            <span className="shrink-0 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-zinc-500">
                              {OPTION_LETTERS[oIdx]}
                            </span>
                            <div className="min-w-0 flex-1 break-words">
                              <MathFormula latex={optLatex} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Recall Grading when Hide Answers is active */}
                    {hideAnswers && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSelfMark(item.id, true)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            marked === "correct"
                              ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                              : "border-white/[0.08] bg-[#0c0c0e] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-200"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          Got it
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSelfMark(item.id, false)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            marked === "wrong"
                              ? "border-rose-500/50 bg-rose-500/20 text-rose-200"
                              : "border-white/[0.08] bg-[#0c0c0e] text-zinc-300 hover:border-rose-500/40 hover:text-rose-200"
                          }`}
                        >
                          <XCircle className="h-3 w-3" />
                          Mark Wrong
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cropped Sheet Snippet */}
                  {showSnippets && item.croppedImage && !isHidden && (
                    <div
                      className={
                        layoutMode === "sheet" ? "md:col-span-4" : "mt-1"
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxSrc({
                            src: item.croppedImage!,
                            caption: `${item.chapter} — ${item.topic}`,
                          })
                        }
                        className="group relative block w-full overflow-hidden rounded-lg border border-white/[0.1] bg-white p-1.5 transition hover:border-amber-400/60 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.croppedImage}
                          alt={item.topic}
                          loading="lazy"
                          className="mx-auto max-h-36 w-full object-contain"
                        />
                        <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-zinc-900/90 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-80 group-hover:opacity-100">
                          <ZoomIn className="h-2.5 w-2.5" />
                          Zoom
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BulkRemoveBar
        selectedCount={selectedIds.size}
        visibleCount={filteredFormulas.length}
        onSelectAllVisible={() =>
          setSelectedIds(new Set(filteredFormulas.map((f) => f.id)))
        }
        onClearSelection={() => setSelectedIds(new Set())}
        onRemoveSelected={() => void handleRemoveIds(Array.from(selectedIds))}
        deletedCount={deletedBackup.length}
        onUndoDelete={() => void handleUndoDelete()}
        onDismissUndo={() => setDeletedBackup([])}
      />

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

function ChapterSheetRoute() {
  const searchParams = useSearchParams();
  const chapterName = searchParams.get("name") || "";
  return <ChapterSheetInner key={chapterName} chapterName={chapterName} />;
}

export default function ChapterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
        </div>
      }
    >
      <ChapterSheetRoute />
    </Suspense>
  );
}
