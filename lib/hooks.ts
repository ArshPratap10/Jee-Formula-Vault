"use client";

import { useSyncExternalStore } from "react";
import { getStreakMeta } from "@/lib/db";
import type { UserStreakMeta } from "@/lib/types";

const emptySubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const SERVER_STREAK: UserStreakMeta = {
  streakDays: 0,
  lastPracticeDate: null,
  todayCount: 0,
};

let cachedRawKey = "";
let cachedStreak: UserStreakMeta = SERVER_STREAK;

function subscribeStreak(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedRawKey = "";
    onStoreChange();
  };
  window.addEventListener("jfv-stats-updated", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("jfv-stats-updated", handler);
    window.removeEventListener("storage", handler);
  };
}

function getStreakSnapshot(): UserStreakMeta {
  if (typeof window === "undefined") return SERVER_STREAK;
  const raw = window.localStorage.getItem("jfv_streak_v1") || "";
  if (raw === cachedRawKey && cachedStreak !== SERVER_STREAK) {
    return cachedStreak;
  }
  cachedRawKey = raw;
  cachedStreak = getStreakMeta();
  return cachedStreak;
}

export function useStreakMeta(): UserStreakMeta {
  return useSyncExternalStore(
    subscribeStreak,
    getStreakSnapshot,
    () => SERVER_STREAK
  );
}
