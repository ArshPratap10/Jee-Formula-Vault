"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Play,
  ShieldAlert,
  Star,
} from "lucide-react";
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
  index: number;
  summary: ChapterSummary;
  isSelectedForMix: boolean;
  onToggleMix: (chapter: string) => void;
}

export function ChapterCard({
  index,
  summary,
  isSelectedForMix,
  onToggleMix,
}: ChapterCardProps) {
  const masteryPct =
    summary.totalCount > 0
      ? Math.round((summary.masteredCount / summary.totalCount) * 100)
      : 0;
  const chapterHref = `/chapter?name=${encodeURIComponent(summary.chapter)}`;
  const quizHref = `/quiz?chapters=${encodeURIComponent(
    summary.chapter
  )}&length=all&timer=0&mode=chapter`;

  return (
    <div
      className={`group flex flex-col justify-between rounded-xl border p-4 transition-colors duration-150 ${
        isSelectedForMix
          ? "border-amber-400/55 bg-[#171510]"
          : "border-white/[0.08] bg-[#111114] hover:border-white/[0.16] hover:bg-[#151519]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link
            href={chapterHref}
            className="min-w-0 flex-1 cursor-pointer focus:outline-none"
          >
            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
              <span className="font-[family-name:var(--font-jetbrains)] font-semibold text-[#e2a93b] tabular-nums">
                {String(index).padStart(2, "0")}
              </span>
              <span className="text-zinc-700">/</span>
              <span className="font-[family-name:var(--font-jetbrains)] tabular-nums text-zinc-400">
                {summary.totalCount} Qs
              </span>
              {summary.lastAccuracy !== null && (
                <>
                  <span className="text-zinc-700">&bull;</span>
                  <span
                    className={`font-[family-name:var(--font-jetbrains)] font-medium tabular-nums ${
                      summary.lastAccuracy >= 80
                        ? "text-emerald-400"
                        : summary.lastAccuracy >= 50
                        ? "text-amber-300"
                        : "text-rose-400"
                    }`}
                  >
                    {summary.lastAccuracy}%
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-1.5 font-[family-name:var(--font-serif)] text-lg font-medium leading-snug text-[#f4f4f0] transition-colors group-hover:text-white">
              {summary.chapter}
            </h3>
          </Link>

          <button
            type="button"
            onClick={() => onToggleMix(summary.chapter)}
            aria-label={
              isSelectedForMix
                ? `Remove ${summary.chapter} from mix`
                : `Add ${summary.chapter} to mix`
            }
            title="Select for Mix Chapters quiz"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
              isSelectedForMix
                ? "border-[#e2a93b] bg-[#e2a93b] text-[#09090b]"
                : "border-white/[0.16] bg-[#09090b] text-transparent hover:border-white/[0.35]"
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </button>
        </div>

        {(summary.mistakeCount > 0 || summary.starredCount > 0) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px]">
            {summary.mistakeCount > 0 && (
              <span className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains)] text-rose-400 tabular-nums">
                <ShieldAlert className="h-3 w-3" />
                {summary.mistakeCount} missed
              </span>
            )}
            {summary.starredCount > 0 && (
              <span className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains)] text-[#e2a93b] tabular-nums">
                <Star className="h-3 w-3 fill-[#e2a93b] text-[#e2a93b]" />
                {summary.starredCount}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500">
          <span>Mastered</span>
          <span className="font-[family-name:var(--font-jetbrains)] tabular-nums text-zinc-400">
            {summary.masteredCount}/{summary.totalCount}
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-[#e2a93b] transition-all duration-300"
            style={{ width: `${masteryPct}%` }}
          />
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          <Link
            href={chapterHref}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-[#0c0c0e] px-2.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white cursor-pointer"
          >
            <span>All Questions</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
          </Link>

          <Link
            href={quizHref}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#f4f1ea] px-3.5 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Practice</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
