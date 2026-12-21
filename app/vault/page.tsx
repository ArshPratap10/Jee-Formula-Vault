"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookMarked,
  Check,
  CheckSquare,
  Edit3,
  Eye,
  EyeOff,
  FileImage,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import { BulkRemoveBar } from "@/components/BulkRemoveBar";
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula, RichMathText } from "@/components/MathFormula";
import {
  db,
  deleteFormulas,
  ensureDatabaseSeeded,
  ensurePhysicalChemSeeded,
  restoreDefaultEdunitiDeck,
  restoreFormulas,
  toggleFormulaStar,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";
import { PHYSICAL_CHEM_CHAPTER_ORDER } from "@/lib/physicalChemData";
import { CHAPTER_ORDER } from "@/lib/sampleData";
import type { FormulaItem, SubjectKind } from "@/lib/types";

type VaultTab = "all" | "mistakes" | "starred";
type SubjectFilter = "All" | SubjectKind;

function VaultBrowserInner({ initialTab }: { initialTab: string | null }) {
  const mounted = useHydrated();
  const [tab, setTab] = useState<VaultTab>(
    initialTab === "mistakes" || initialTab === "starred" ? initialTab : "all"
  );
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("All");
  const [selectedChapter, setSelectedChapter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideFormulas, setHideFormulas] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [editingItem, setEditingItem] = useState<FormulaItem | null>(null);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deletedBackup, setDeletedBackup] = useState<FormulaItem[]>([]);

  useEffect(() => {
    void ensureDatabaseSeeded();
    void ensurePhysicalChemSeeded();
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const subjectScopedFormulas = useMemo(() => {
    if (subjectFilter === "All") return formulas || [];
    return (formulas || []).filter(
      (f) => (f.subject ?? "Physics") === subjectFilter
    );
  }, [formulas, subjectFilter]);

  const chapters = useMemo(() => {
    const set = new Set<string>();
    for (const f of subjectScopedFormulas) set.add(f.chapter);
    const orderMap = new Map(
      [...CHAPTER_ORDER, ...PHYSICAL_CHEM_CHAPTER_ORDER].map((c, idx) => [
        c,
        idx,
      ])
    );
    return Array.from(set).sort((a, b) => {
      const ia = orderMap.get(a) ?? 999;
      const ib = orderMap.get(b) ?? 999;
      return ia !== ib ? ia - ib : a.localeCompare(b);
    });
  }, [subjectScopedFormulas]);

  const mistakeCount = subjectScopedFormulas.filter(
    (f) => f.inMistakeVault
  ).length;
  const starredCount = subjectScopedFormulas.filter((f) => f.starred).length;

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjectScopedFormulas.filter((f) => {
      if (tab === "mistakes" && !f.inMistakeVault) return false;
      if (tab === "starred" && !f.starred) return false;
      if (selectedChapter !== "All" && f.chapter !== selectedChapter) return false;
      if (q) {
        const hay = `${f.chapter} ${f.topic} ${f.question} ${f.conditionNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedChapter, subjectScopedFormulas, tab]);

  const quizSubjectParam =
    subjectFilter === "Physical Chemistry"
      ? "&subject=physical"
      : subjectFilter === "Physics"
      ? "&subject=physics"
      : "";

  const togglePeek = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    await db.formulas.put(editingItem);
    setEditingItem(null);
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
    const removed = (formulas || []).filter((f) => idSet.has(f.id));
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

  const handleRestoreDefaults = async () => {
    const count = await restoreDefaultEdunitiDeck();
    setRestoreMessage(
      count > 0
        ? `Restored ${count} missing Eduniti formula cards.`
        : "All Eduniti formulas are already present in your Vault."
    );
    window.setTimeout(() => setRestoreMessage(null), 4000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-7 sm:px-6 lg:pt-9">
      {/* Header & Quick Quiz CTAs */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.18em] text-[#e2a93b]">
            Formula Browser &amp; Mistake Vault
          </p>
          <h1 className="mt-1.5 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#f4f4f0]">
            Inspect, Recall &amp; Clear Weak Formulas
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
            Missed formulas stay in the Mistake Vault until answered correctly{" "}
            <strong className="text-zinc-200">twice in a row</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/quiz?mode=mistakes${quizSubjectParam}&length=all&timer=0`}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              mistakeCount > 0
                ? "bg-rose-500 text-white hover:bg-rose-400"
                : "pointer-events-none border border-white/[0.08] bg-[#111114] text-zinc-600"
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span className="tabular-nums">Quiz Mistake Vault ({mistakeCount})</span>
          </Link>

          <Link
            href={`/quiz?mode=starred${quizSubjectParam}&length=all&timer=0`}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              starredCount > 0
                ? "border-amber-400/40 bg-amber-400/12 text-amber-200 hover:bg-amber-400/20"
                : "pointer-events-none border-white/[0.08] bg-[#111114] text-zinc-600"
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-[#e2a93b] text-[#e2a93b]" />
            <span className="tabular-nums">Quiz Starred ({starredCount})</span>
          </Link>
        </div>
      </div>

      {/* Subject Scope Filter */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {(["All", "Physics", "Physical Chemistry"] as SubjectFilter[]).map(
          (subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => {
                setSubjectFilter(subj);
                setSelectedChapter("All");
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                subjectFilter === subj
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/[0.08] bg-[#111114] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {subj === "All" ? "All Subjects" : subj}
            </button>
          )
        )}
      </div>

      {/* Controls Row */}
      <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#111114] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === "all"
                ? "bg-[#f4f1ea] font-semibold text-[#09090b]"
                : "bg-[#0c0c0e] text-zinc-400 hover:text-zinc-100"
            }`}
          >
            All Cards ({subjectScopedFormulas.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("mistakes")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === "mistakes"
                ? "bg-rose-500 font-semibold text-white"
                : "bg-[#0c0c0e] text-rose-300/80 hover:text-rose-200"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Mistake Vault ({mistakeCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("starred")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === "starred"
                ? "bg-[#e2a93b] font-semibold text-[#09090b]"
                : "bg-[#0c0c0e] text-amber-200/80 hover:text-amber-200"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            Starred ({starredCount})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200 focus:border-amber-400/50 focus:outline-none cursor-pointer"
          >
            <option value="All">All Chapters</option>
            {chapters.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formula or topic..."
              className="w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] py-2 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setHideFormulas((v) => !v);
              setRevealedIds(new Set());
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              hideFormulas
                ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                : "border-white/[0.1] bg-[#0c0c0e] text-zinc-300 hover:border-white/[0.2]"
            }`}
          >
            {hideFormulas ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                Show All Formulas
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide Formulas
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleRestoreDefaults()}
            title="Restore any deleted Eduniti default formulas"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sync Defaults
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
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              selectedIds.size > 0
                ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
                : "border-white/[0.1] bg-[#0c0c0e] text-zinc-300 hover:border-white/[0.2] hover:text-white"
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            {selectedIds.size > 0
              ? `Selected (${selectedIds.size})`
              : "Select All"}
          </button>
        </div>
      </div>

      {restoreMessage && (
        <div className="mt-3 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-4 py-2 text-xs font-medium text-emerald-200">
          {restoreMessage}
        </div>
      )}

      {/* Formula Cards Grid */}
      {!mounted ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]"
            />
          ))}
        </div>
      ) : filteredFormulas.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-white/[0.1] bg-[#111114] p-12 text-center">
          <BookMarked className="mx-auto h-9 w-9 text-zinc-500" />
          <p className="mt-3 text-sm font-medium text-zinc-300">
            {tab === "mistakes"
              ? "No formulas in your Mistake Vault right now!"
              : tab === "starred"
              ? "No starred formulas found for this filter."
              : "No formulas match your search."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredFormulas.map((item) => {
            const isHidden = hideFormulas && !revealedIds.has(item.id);
            const isSelected = selectedIds.has(item.id);

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? "border-rose-500/50 bg-[#181114]"
                    : item.inMistakeVault
                    ? "border-rose-500/30 bg-[#111114]"
                    : "border-white/[0.08] bg-[#111114] hover:border-white/[0.15]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSelect(item.id)}
                        aria-label={
                          isSelected
                            ? `Deselect ${item.topic}`
                            : `Select ${item.topic} for removal`
                        }
                        title="Select formula to remove"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                          isSelected
                            ? "border-rose-400 bg-rose-500 text-white"
                            : "border-white/[0.18] bg-[#09090b] text-transparent hover:border-white/[0.4]"
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      </button>
                      <Link
                        href={`/chapter?name=${encodeURIComponent(item.chapter)}`}
                        className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] font-medium text-[#e2a93b] transition-colors hover:bg-white/[0.12] cursor-pointer"
                      >
                        {item.chapter}
                      </Link>
                      <span className="rounded-md bg-white/[0.05] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] text-zinc-400">
                        {item.classLevel}
                      </span>
                      {item.contentKind === "graph" && (
                        <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-[#e2a93b]">
                          Graph
                        </span>
                      )}
                      {item.contentKind === "concept" && (
                        <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium text-sky-300">
                          Key Concept
                        </span>
                      )}
                      {item.inMistakeVault && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300 tabular-nums">
                          <ShieldAlert className="h-3 w-3" />
                          Streak {item.correctStreak}/2
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void toggleFormulaStar(item.id)}
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                          item.starred
                            ? "text-[#e2a93b]"
                            : "text-zinc-500 hover:text-amber-300"
                        }`}
                        title="Toggle Star"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            item.starred ? "fill-[#e2a93b] text-[#e2a93b]" : ""
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.08] hover:text-zinc-200 cursor-pointer"
                        title="Edit Formula"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemoveIds([item.id])}
                        className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        title="Delete Formula"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-wider text-zinc-500">
                    {item.topic}
                  </div>
                  <p className="mt-1 text-sm font-medium text-zinc-100">
                    <RichMathText text={item.question} />
                  </p>

                  {/* Formula Box (supports Hide Formulas toggle) */}
                  <div
                    onClick={() => {
                      if (hideFormulas) togglePeek(item.id);
                    }}
                    className={`relative mt-3 overflow-hidden rounded-lg border px-3.5 py-2.5 transition-colors ${
                      hideFormulas ? "cursor-pointer" : ""
                    } ${
                      isHidden
                        ? "border-white/[0.1] bg-[#0c0c0e]"
                        : "border-emerald-500/25 bg-emerald-950/15 text-emerald-100"
                    }`}
                  >
                    <div
                      className={`transition duration-200 ${
                        isHidden ? "select-none opacity-0" : ""
                      }`}
                    >
                      <MathFormula latex={item.correctFormulaLatex} displayMode />
                    </div>
                    {isHidden && (
                      <div className="absolute inset-0 flex items-center justify-center gap-1.5 text-xs font-medium text-amber-200">
                        <Eye className="h-3.5 w-3.5" />
                        Tap to reveal formula
                      </div>
                    )}
                  </div>

                  {item.conditionNote && (
                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                      <RichMathText text={item.conditionNote} />
                    </p>
                  )}
                </div>

                {/* Footer: Sheet snippet + stats */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] text-zinc-500 tabular-nums">
                    Seen {item.timesSeen || 0}x &bull;{" "}
                    {item.timesSeen > 0
                      ? `${Math.round((item.timesCorrect / item.timesSeen) * 100)}% acc`
                      : "Unpracticed"}
                  </div>

                  {item.croppedImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxSrc({
                          src: item.croppedImage!,
                          caption: `${item.chapter} — ${item.topic}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-white cursor-pointer"
                    >
                      <FileImage className="h-3.5 w-3.5 text-[#e2a93b]" />
                      Sheet Snippet
                      <ZoomIn className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Formula Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="w-full max-w-xl rounded-xl border border-white/[0.12] bg-[#111114] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                Edit Formula Card
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Chapter
                  </label>
                  <input
                    value={editingItem.chapter}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, chapter: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400">
                    Topic
                  </label>
                  <input
                    value={editingItem.topic}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, topic: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400">
                  Question Prompt
                </label>
                <input
                  value={editingItem.question}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, question: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-emerald-300">
                  Correct Formula LaTeX
                </label>
                <input
                  value={editingItem.correctFormulaLatex}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      correctFormulaLatex: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-emerald-500/35 bg-[#0c0c0e] px-3 py-2 font-[family-name:var(--font-jetbrains)] text-xs text-emerald-200"
                />
                <div className="mt-1.5 rounded-lg border border-emerald-500/20 bg-emerald-950/15 px-3 py-2 text-emerald-100">
                  <MathFormula latex={editingItem.correctFormulaLatex} />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-400">
                  Condition Note
                </label>
                <textarea
                  rows={2}
                  value={editingItem.conditionNote}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      conditionNote: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-200"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-4 py-2 text-xs font-medium text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveEdit()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] hover:bg-white cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </div>
          </div>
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
    </div>
  );
}

function VaultRouteWrapper() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  return <VaultBrowserInner key={tabParam || "all"} initialTab={tabParam} />;
}

export default function VaultPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="h-64 animate-pulse rounded-xl border border-white/[0.08] bg-[#111114]" />
        </div>
      }
    >
      <VaultRouteWrapper />
    </Suspense>
  );
}
