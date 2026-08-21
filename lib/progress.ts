"use client";

import { supabase } from "@/lib/supabase";

export type ProgressState = {
  completedLevelIds: string[];
  xp: number;
};

const storageKey = "circuitquest:progress:v1";
const progressEvent = "circuitquest:progress-updated";
const defaultProgress: ProgressState = { completedLevelIds: [], xp: 0 };


export function getProgress(): ProgressState {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return defaultProgress;
    const progress = JSON.parse(stored) as Partial<ProgressState>;
    return {
      completedLevelIds: Array.isArray(progress.completedLevelIds) ? progress.completedLevelIds : [],
      xp: typeof progress.xp === "number" ? progress.xp : 0,
    };
  } catch {
    return defaultProgress;
  }
}

function saveProgress(progress: ProgressState) {
  window.localStorage.setItem(storageKey, JSON.stringify(progress));
  window.dispatchEvent(new Event(progressEvent));
}

/** Completes a level locally first, then syncs it when Supabase is configured. */
export async function completeLevel(levelId: string, xp: number) {
  const current = getProgress();
  if (current.completedLevelIds.includes(levelId)) return current;

  const progress = {
    completedLevelIds: [...current.completedLevelIds, levelId],
    xp: current.xp + xp,
  };
  saveProgress(progress);

  if (!supabase) return progress;
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return progress;
    await supabase.rpc("complete_level", { p_level_id: levelId, p_xp: xp });
  } catch {
    // The local result is intentionally retained for unreliable hackathon Wi-Fi.
  }
  return progress;
}

/** Restores progress saved for the signed-in maker. */
export async function syncProgressFromCloud() {
  if (!supabase) return getProgress();
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return getProgress();
    const { data, error } = await supabase
      .from("level_progress")
      .select("level_id, xp_earned")
      .eq("user_id", user.id);
    if (error || !data) return getProgress();
    const current = getProgress();
    const completedLevelIds = Array.from(new Set([...current.completedLevelIds, ...data.map((row) => row.level_id)]));
    const xp = data.reduce((total, row) => total + row.xp_earned, 0);
    const progress = { completedLevelIds, xp: Math.max(current.xp, xp) };
    saveProgress(progress);
    return progress;
  } catch {
    return getProgress();
  }
}

export function onProgressChange(listener: () => void) {
  window.addEventListener(progressEvent, listener);
  return () => window.removeEventListener(progressEvent, listener);
}
