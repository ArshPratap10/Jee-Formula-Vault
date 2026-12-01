"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookMarked,
  Check,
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
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula, RichMathText } from "@/components/MathFormula";
import {
  db,
  ensureDatabaseSeeded,
  restoreDefaultEdunitiDeck,
  toggleFormulaStar,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";
import { CHAPTER_ORDER } from "@/lib/sampleData";
import type { FormulaItem } from "@/lib/types";

type VaultTab = "all" | "mistakes" | "starred";

function VaultBrowserInner({ initialTab }: { initialTab: string | null }) {
  const mounted = useHydrated();
  const [tab, setTab] = useState<VaultTab>(
    initialTab === "mistakes" || initialTab === "starred" ? initialTab : "all"
  );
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

  useEffect(() => {
    void ensureDatabaseSeeded();
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const chapters = useMemo(() => {
    const set = new Set<string>();
    for (const f of formulas || []) set.add(f.chapter);
    const orderMap = new Map(CHAPTER_ORDER.map((c, idx) => [c, idx]));
    return Array.from(set).sort((a, b) => {
      const ia = orderMap.get(a) ?? 999;
      const ib = orderMap.get(b) ?? 999;
      return ia !== ib ? ia - ib : a.localeCompare(b);
    });
  }, [formulas]);

  const mistakeCount = formulas?.filter((f) => f.inMistakeVault).length ?? 0;
  const starredCount = formulas?.filter((f) => f.starred).length ?? 0;

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (formulas || []).filter((f) => {
      if (tab === "mistakes" && !f.inMistakeVault) return false;
      if (tab === "starred" && !f.starred) return false;
      if (selectedChapter !== "All" && f.chapter !== selectedChapter) return false;
      if (q) {
        const hay = `${f.chapter} ${f.topic} ${f.question} ${f.conditionNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [formulas, searchQuery, selectedChapter, tab]);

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

  const handleDelete = async (id: string) => {
    await db.formulas.delete(id);
    window.dispatchEvent(new Event("jfv-stats-updated"));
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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header & Quick Quiz CTAs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <BookMarked className="h-4 w-4" />
            <span>Formula Browser &amp; Mistake Vault</span>
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-space)] text-2xl font-bold text-white sm:text-3xl">
            Inspect, Recall &amp; Clear Weak Formulas
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Missed formulas stay in the Mistake Vault until answered correctly{" "}
            <strong className="text-slate-200">twice in a row</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/quiz?mode=mistakes&length=all&timer=0"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              mistakeCount > 0
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400"
                : "pointer-events-none border border-slate-800 bg-slate-900 text-slate-500"
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Quiz Mistake Vault ({mistakeCount})
          </Link>

          <Link
            href="/quiz?mode=starred&length=all&timer=0"
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              starredCount > 0
                ? "border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                : "pointer-events-none border-slate-800 bg-slate-900 text-slate-500"
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            Quiz Starred ({starredCount})
          </Link>
        </div>
      </div>

      {/* Controls Row */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0f1522] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === "all"
                ? "bg-indigo-500 text-white"
                : "bg-slate-950/70 text-slate-400 hover:text-slate-200"
            }`}
          >
            All Formulas ({formulas?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab("mistakes")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === "mistakes"
                ? "bg-rose-500 text-white"
                : "bg-slate-950/70 text-rose-300/80 hover:text-rose-200"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Mistake Vault ({mistakeCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("starred")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === "starred"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-950/70 text-amber-200/80 hover:text-amber-200"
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
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-400 focus:outline-none"
          >
            <option value="All">All Chapters</option>
            {chapters.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formula or topic..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setHideFormulas((v) => !v);
              setRevealedIds(new Set());
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              hideFormulas
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sync Defaults
          </button>
        </div>
      </div>

      {restoreMessage && (
        <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-medium text-emerald-200">
          {restoreMessage}
        </div>
      )}

      {/* Formula Cards Grid */}
      {!mounted ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : filteredFormulas.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <BookMarked className="mx-auto h-9 w-9 text-slate-500" />
          <p className="mt-3 text-sm font-medium text-slate-300">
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

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  item.inMistakeVault
                    ? "border-rose-500/35 bg-[#0f1522]"
                    : "border-slate-800/90 bg-[#0f1522]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
                        {item.chapter}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] text-slate-400">
                        {item.classLevel}
                      </span>
                      {item.inMistakeVault && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300">
                          <ShieldAlert className="h-3 w-3" />
                          Streak {item.correctStreak}/2
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void toggleFormulaStar(item.id)}
                        className={`rounded-lg p-1.5 transition ${
                          item.starred
                            ? "text-amber-400"
                            : "text-slate-500 hover:text-amber-300"
                        }`}
                        title="Toggle Star"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            item.starred ? "fill-amber-400 text-amber-400" : ""
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
                        title="Edit Formula"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                        title="Delete Formula"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 text-xs font-semibold text-slate-400">
                    {item.topic}
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-100">
                    <RichMathText text={item.question} />
                  </p>

                  {/* Formula Box (supports Hide Formulas toggle) */}
                  <div
                    onClick={() => {
                      if (hideFormulas) togglePeek(item.id);
                    }}
                    className={`relative mt-3 overflow-hidden rounded-xl border px-3.5 py-2.5 transition ${
                      hideFormulas ? "cursor-pointer" : ""
                    } ${
                      isHidden
                        ? "border-slate-700 bg-slate-950/90"
                        : "border-emerald-500/30 bg-emerald-950/20 text-emerald-200"
                    }`}
                  >
                    <div
                      className={`transition duration-200 ${
                        isHidden ? "select-none blur-md opacity-25" : ""
                      }`}
                    >
                      <MathFormula latex={item.correctFormulaLatex} displayMode />
                    </div>
                    {isHidden && (
                      <div className="absolute inset-0 flex items-center justify-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <Eye className="h-3.5 w-3.5" />
                        Tap to reveal formula
                      </div>
                    )}
                  </div>

                  {item.conditionNote && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                      <RichMathText text={item.conditionNote} />
                    </p>
                  )}
                </div>

                {/* Footer: Sheet snippet + stats */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] text-slate-500">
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-indigo-300 transition hover:border-indigo-400 hover:text-white"
                    >
                      <FileImage className="h-3.5 w-3.5" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="font-[family-name:var(--font-space)] text-lg font-bold text-white">
                Edit Formula Card
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    Chapter
                  </label>
                  <input
                    value={editingItem.chapter}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, chapter: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400">
                    Topic
                  </label>
                  <input
                    value={editingItem.topic}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, topic: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400">
                  Question Prompt
                </label>
                <input
                  value={editingItem.question}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, question: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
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
                  className="mt-1 w-full rounded-xl border border-emerald-500/40 bg-slate-950 px-3 py-2 font-[family-name:var(--font-jetbrains)] text-xs text-emerald-200"
                />
                <div className="mt-1.5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 px-3 py-2 text-emerald-200">
                  <MathFormula latex={editingItem.correctFormulaLatex} />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400">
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
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveEdit()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
              >
                <Check className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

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
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="h-64 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/50" />
        </div>
      }
    >
      <VaultRouteWrapper />
    </Suspense>
  );
}
