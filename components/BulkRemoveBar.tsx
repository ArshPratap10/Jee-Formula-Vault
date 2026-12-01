"use client";

import React from "react";
import { RotateCcw, Trash2, X } from "lucide-react";

interface BulkRemoveBarProps {
  selectedCount: number;
  visibleCount: number;
  onSelectAllVisible: () => void;
  onClearSelection: () => void;
  onRemoveSelected: () => void;
  deletedCount: number;
  onUndoDelete: () => void;
  onDismissUndo: () => void;
}

export function BulkRemoveBar({
  selectedCount,
  visibleCount,
  onSelectAllVisible,
  onClearSelection,
  onRemoveSelected,
  deletedCount,
  onUndoDelete,
  onDismissUndo,
}: BulkRemoveBarProps) {
  if (selectedCount === 0 && deletedCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col gap-2">
      {deletedCount > 0 && (
        <div className="animate-reveal flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-[#111114]/95 px-4 py-2.5 text-xs shadow-2xl backdrop-blur-xl">
          <span className="text-zinc-200">
            Removed <strong className="font-[family-name:var(--font-jetbrains)] text-white">{deletedCount}</strong>{" "}
            {deletedCount === 1 ? "question" : "questions"}.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUndoDelete}
              className="inline-flex items-center gap-1 rounded-md bg-[#f4f1ea] px-2.5 py-1 text-[11px] font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Undo
            </button>
            <button
              type="button"
              onClick={onDismissUndo}
              aria-label="Dismiss notification"
              className="rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {selectedCount > 0 && (
        <div className="animate-reveal flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-[#111114]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            <span className="font-[family-name:var(--font-jetbrains)] text-xs font-semibold text-white tabular-nums">
              {selectedCount} selected
            </span>
            {selectedCount < visibleCount && (
              <button
                type="button"
                onClick={onSelectAllVisible}
                className="text-xs font-medium text-[#e2a93b] hover:underline cursor-pointer"
              >
                Select all ({visibleCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearSelection}
              className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onRemoveSelected}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Selected ({selectedCount})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
