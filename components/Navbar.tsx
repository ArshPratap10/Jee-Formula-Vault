"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Atom,
  BookMarked,
  Crop,
  Flame,
  LayoutGrid,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { db, ensureDatabaseSeeded, isFormulaMastered } from "@/lib/db";
import { useHydrated, useStreakMeta } from "@/lib/hooks";

export function Navbar() {
  const pathname = usePathname();
  const mounted = useHydrated();
  const streak = useStreakMeta();

  useEffect(() => {
    void ensureDatabaseSeeded();
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const totalCount = formulas?.length ?? 0;
  const masteredCount = formulas?.filter(isFormulaMastered).length ?? 0;
  const mistakeCount = formulas?.filter((f) => f.inMistakeVault).length ?? 0;

  const navLinks = [
    { href: "/", label: "Chapters", icon: LayoutGrid },
    {
      href: "/vault",
      label: "Formula Vault",
      icon: BookMarked,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
    },
    { href: "/scan", label: "Custom Crop", icon: Crop },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#080b12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
              <Atom className="h-4 w-4" />
            </div>
            <span className="font-[family-name:var(--font-space)] text-sm font-bold tracking-tight text-white sm:text-base">
              JEE Formula Vault
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-xl bg-slate-900/90 p-1 ring-1 ring-slate-800/80 sm:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                    isActive
                      ? "bg-slate-800 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-rose-500/20 px-1.5 py-0.2 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {mounted && (
            <>
              <div className="hidden items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300 ring-1 ring-slate-800 md:flex">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span className="font-[family-name:var(--font-jetbrains)]">
                  {streak.streakDays}d
                </span>
              </div>
              <div className="hidden items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300 ring-1 ring-slate-800 md:flex">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-[family-name:var(--font-jetbrains)]">
                  {masteredCount}/{totalCount}
                </span>
              </div>
              {mistakeCount > 0 && (
                <Link
                  href="/quiz?mode=mistakes&length=all&timer=0"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30 transition hover:bg-rose-500/25"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Mistakes ({mistakeCount})</span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex items-center justify-around border-t border-slate-800/70 bg-slate-950/80 px-2 py-1.5 sm:hidden">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium ${
                isActive ? "bg-slate-800 text-white" : "text-slate-400"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-rose-500/20 px-1.5 text-[10px] text-rose-300">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
