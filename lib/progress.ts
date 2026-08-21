"use client";

import { createClient } from "@supabase/supabase-js";

export type ProgressState = {
  completedLevelIds: string[];
  xp: number;
};

const storageKey = "circuitquest:progress:v1";
const progressEvent = "circuitquest:progress-updated";
const defaultProgress: ProgressState = { completedLevelIds: [], xp: 0 };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = url && anonKey ? createClient(url, anonKey) : null;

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
    const user = auth.user ?? (await supabase.auth.signInAnonymously()).data.user;
    if (!user) return progress;
    await supabase.from("level_progress").upsert(
      { user_id: user.id, level_id: levelId, completed_at: new Date().toISOString(), xp_earned: xp },
      { onConflict: "user_id,level_id" },
    );
  } catch {
    // The local result is intentionally retained for unreliable hackathon Wi-Fi.
  }
  return progress;
}

/** Restores progress saved for this browser's anonymous Supabase user. */
export async function syncProgressFromCloud() {
  if (!supabase) return getProgress();
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user ?? (await supabase.auth.signInAnonymously()).data.user;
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
