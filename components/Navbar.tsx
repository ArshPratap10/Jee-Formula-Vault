"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Atom,
  Beaker,
  BookMarked,
  Crop,
  FlaskConical,
  LayoutGrid,
  ShieldAlert,
} from "lucide-react";
import {
  db,
  ensureDatabaseSeeded,
  ensureInorganicSeeded,
  ensureOrganicSeeded,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";

export function Navbar() {
  const pathname = usePathname();
  const mounted = useHydrated();
  const isPhysicalRoute = pathname.startsWith("/physical");
  const isOrganicRoute = pathname.startsWith("/organic");
  const isInorganicRoute = pathname.startsWith("/inorganic");

  useEffect(() => {
    void ensureDatabaseSeeded();
    void ensureOrganicSeeded();
    void ensureInorganicSeeded();
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const organicQuestions = useLiveQuery(
    async () => (mounted ? db.organicQuestions.toArray() : []),
    [mounted],
    []
  );

  const inorganicQuestions = useLiveQuery(
    async () => (mounted ? db.inorganicQuestions.toArray() : []),
    [mounted],
    []
  );

  const physicsMistakeCount =
    formulas?.filter(
      (f) => (f.subject ?? "Physics") === "Physics" && f.inMistakeVault
    ).length ?? 0;
  const physicalMistakeCount =
    formulas?.filter(
      (f) => f.subject === "Physical Chemistry" && f.inMistakeVault
    ).length ?? 0;
  const organicMistakeCount =
    organicQuestions?.filter((q) => q.inMistakeVault).length ?? 0;
  const inorganicMistakeCount =
    inorganicQuestions?.filter((q) => q.inMistakeVault).length ?? 0;

  const activeMistakeCount = isInorganicRoute
    ? inorganicMistakeCount
    : isOrganicRoute
    ? organicMistakeCount
    : isPhysicalRoute
    ? physicalMistakeCount
    : physicsMistakeCount;
  const activeMistakeHref = isInorganicRoute
    ? "/inorganic/quiz?mode=mistakes&length=all&timer=0"
    : isOrganicRoute
    ? "/organic/quiz?mode=mistakes&length=all&timer=0"
    : isPhysicalRoute
    ? "/quiz?mode=mistakes&subject=physical&length=all&timer=0"
    : "/quiz?mode=mistakes&subject=physics&length=all&timer=0";

  const navLinks = [
    {
      href: "/",
      label: "Physics",
      mobileLabel: "Physics",
      icon: LayoutGrid,
      badge: physicsMistakeCount > 0 ? physicsMistakeCount : undefined,
      match: (p: string) => p === "/" || p.startsWith("/chapter"),
    },
    {
      href: "/physical",
      label: "Physical",
      mobileLabel: "Physical",
      icon: Beaker,
      badge: physicalMistakeCount > 0 ? physicalMistakeCount : undefined,
      match: (p: string) => p.startsWith("/physical"),
    },
    {
      href: "/organic",
      label: "Organic",
      mobileLabel: "Organic",
      icon: FlaskConical,
      badge: organicMistakeCount > 0 ? organicMistakeCount : undefined,
      match: (p: string) => p.startsWith("/organic"),
    },
    {
      href: "/inorganic",
      label: "Inorganic",
      mobileLabel: "IOC",
      icon: Atom,
      badge: inorganicMistakeCount > 0 ? inorganicMistakeCount : undefined,
      match: (p: string) => p.startsWith("/inorganic"),
    },
    {
      href: "/vault",
      label: "Vault",
      mobileLabel: "Vault",
      icon: BookMarked,
      badge:
        physicsMistakeCount + physicalMistakeCount > 0
          ? physicsMistakeCount + physicalMistakeCount
          : undefined,
      match: (p: string) => p.startsWith("/vault"),
    },
    {
      href: "/scan",
      label: "Crop Sheet",
      mobileLabel: "Crop",
      icon: Crop,
      match: (p: string) => p.startsWith("/scan"),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090b]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-[#e2a93b] transition-transform duration-200 group-hover:rotate-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
              <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(30 12 12)" />
              <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-30 12 12)" />
            </svg>
            <span className="font-[family-name:var(--font-serif)] text-lg font-medium tracking-tight text-[#f4f4f0]">
              Formula Vault
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? "bg-white/[0.09] text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-0.5 rounded-full bg-rose-500/20 px-1.5 py-0.2 font-[family-name:var(--font-jetbrains)] text-[10px] font-semibold text-rose-300 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {mounted && activeMistakeCount > 0 && (
            <Link
              href={activeMistakeHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 sm:px-3 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              <span className="tabular-nums">
                Mistakes ({activeMistakeCount})
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="grid grid-cols-6 gap-0.5 border-t border-white/[0.06] bg-[#09090b] px-1 py-1 sm:hidden">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[9.5px] font-medium cursor-pointer ${
                isActive ? "bg-white/[0.09] text-white" : "text-zinc-400"
              }`}
            >
              <span className="relative shrink-0">
                <Icon className="h-3.5 w-3.5" />
                {item.badge !== undefined && (
                  <span
                    className="absolute -right-1 -top-0.5 h-1.5 w-1.5 rounded-full bg-rose-400"
                    aria-label={`${item.badge} mistakes`}
                  />
                )}
              </span>
              <span>{item.mobileLabel}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
