"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldAlert, Star } from "lucide-react";
import type { ClassLevel } from "@/lib/types";

export interface ChapterSummary {
  chapter: string;
  classLevel: ClassLevel;
  totalCount: number;
  masteredCount: number;
  mistakeCount: number;
  starredCount: number;
  lastAccuracy: number | null;
}

interface ChapterCardProps {
  summary: ChapterSummary;
  isSelectedForMix: boolean;
  onToggleMix: (chapter: string) => void;
}

export function ChapterCard({
  summary,
  isSelectedForMix,
  onToggleMix,
}: ChapterCardProps) {
  const masteryPct =
    summary.totalCount > 0
      ? Math.round((summary.masteredCount / summary.totalCount) * 100)
      : 0;

  return (
    <div
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all duration-150 ${
        isSelectedForMix
          ? "border-indigo-500/70 bg-indigo-950/25"
          : "border-slate-800/90 bg-[#0f1522] hover:border-slate-700 hover:bg-[#131b2c]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  summary.classLevel === "11th"
                    ? "text-sky-400"
                    : summary.classLevel === "12th"
                    ? "text-indigo-400"
                    : "text-amber-400"
                }`}
              >
                {summary.classLevel === "Custom"
                  ? "Custom"
                  : `Class ${summary.classLevel}`}
              </span>
              <span className="text-slate-700">&bull;</span>
              <span className="font-[family-name:var(--font-jetbrains)] text-[11px] text-slate-400">
                {summary.totalCount} formulas
              </span>
            </div>
            <h3 className="mt-1.5 font-[family-name:var(--font-space)] text-base font-semibold leading-snug text-slate-100">
              {summary.chapter}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onToggleMix(summary.chapter)}
            aria-label={
              isSelectedForMix
                ? `Remove ${summary.chapter} from mix`
                : `Add ${summary.chapter} to mix`
            }
            title="Select for Mix Chapters quiz"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
              isSelectedForMix
                ? "border-indigo-400 bg-indigo-500 text-white"
                : "border-slate-700 bg-slate-900 text-transparent hover:border-slate-500"
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </button>
        </div>

        {(summary.lastAccuracy !== null ||
          summary.mistakeCount > 0 ||
          summary.starredCount > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            {summary.lastAccuracy !== null && (
              <span className="font-[family-name:var(--font-jetbrains)] text-slate-400">
                Accuracy{" "}
                <strong
                  className={
                    summary.lastAccuracy >= 80
                      ? "text-emerald-400"
                      : summary.lastAccuracy >= 50
                      ? "text-amber-300"
                      : "text-rose-400"
                  }
                >
                  {summary.lastAccuracy}%
                </strong>
              </span>
            )}
            {summary.mistakeCount > 0 && (
              <span className="inline-flex items-center gap-1 text-rose-400">
                <ShieldAlert className="h-3 w-3" />
                {summary.mistakeCount}
              </span>
            )}
            {summary.starredCount > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {summary.starredCount}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span>Mastered</span>
          <span className="font-[family-name:var(--font-jetbrains)] text-slate-400">
            {summary.masteredCount}/{summary.totalCount}
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${masteryPct}%` }}
          />
        </div>

        <Link
          href={`/quiz?chapters=${encodeURIComponent(
            summary.chapter
          )}&length=all&timer=0&mode=chapter`}
          className="mt-3.5 flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-500/60 hover:bg-indigo-500 hover:text-white"
        >
          <span>Practice Chapter</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
